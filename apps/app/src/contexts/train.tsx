"use client";

import type { ITypingResult, ITypingView } from "@/utils/TypingSession";
import type { FC, PropsWithChildren } from "react";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { useDailyStats } from "@/api/getDailyStats";
import { usePreferences } from "@/hooks/usePreferences";
import { useRefState } from "@/hooks/useRefState";
import { useToday } from "@/hooks/useToday";
import { generateText } from "@/utils/generateText";
import { loadPendingSessions } from "@/utils/pendingSessions";
import { periodDateRange } from "@/utils/periodDateRange";
import { TypingSession } from "@/utils/TypingSession";
import { getTargetNgrams } from "@/utils/weakNgrams";

export interface ITrainContext {
  view: ITypingView;
  /** The numbers so far, refreshed once a second. Null before the first key. */
  live: ITypingResult | null;

  typeText: (input: string) => void;
  erase: (count?: number) => void;
  eraseWord: () => void;

  /** Starts over with a new text that targets the mistakes made so far. */
  reset: () => void;
  getResult: () => ITypingResult | null;
}

const EMPTY_VIEW: ITypingView = {
  text: "",
  marks: [],
  isBlocked: false,
  isStarted: false,
  totalWords: 0,
};

export const TrainContext = createContext<ITrainContext>({
  view: EMPTY_VIEW,
  live: null,
  typeText: () => {},
  erase: () => {},
  eraseWord: () => {},
  reset: () => {},
  getResult: () => null,
});

export const TrainProvider: FC<PropsWithChildren> = ({ children }) => {
  const [view, setView] = useState<ITypingView>(EMPTY_VIEW);
  const [live, setLive] = useState<ITypingResult | null>(null);

  const sessionRef = useRef<TypingSession | null>(null);
  const lastTypedSessionRef = useRef<TypingSession | null>(null);

  const { preferences } = usePreferences();
  const {
    errorMode,
    useNumbers,
    usePunctuation,
    useSymbols,
    wordFrequency,
    wordsPerSession,
  } = preferences;

  const [historyStartDate, historyEndDate] = periodDateRange("month", useToday());
  const historyStats = useDailyStats({
    startDate: historyStartDate,
    endDate: historyEndDate,
  });

  const settingsRef = useRefState({
    errorMode,
    text: { useNumbers, usePunctuation, useSymbols, wordFrequency, wordsPerSession },
    historyDays: historyStats.data ?? [],
  });

  const showSession = useCallback(() => {
    if (sessionRef.current) setView(sessionRef.current.getView());
  }, []);

  //#region Actions
  const getNextText = useCallback(
    (session: TypingSession | null, excludeWords: string[]) => {
      const { historyDays, text } = settingsRef.current;

      const history = {
        days: historyDays,
        sessions: loadPendingSessions(),
        now: Date.now(),
      };

      return generateText({
        ...text,
        excludeWords,
        ngrams: getTargetNgrams(
          session?.ngramStats ?? new Map(),
          history,
          session?.getSlowNgrams(),
        ),
      });
    },
    [settingsRef],
  );

  const reset = useCallback(() => {
    /* A text can be replaced before the user touches it. The mistakes that
     * matter are those of the last session with any typing in it. */
    if (sessionRef.current?.getView().isStarted) {
      lastTypedSessionRef.current = sessionRef.current;
    }

    sessionRef.current = new TypingSession({
      text: getNextText(lastTypedSessionRef.current, []),
      stopOnError: settingsRef.current.errorMode === "stop",
      getNextText: (session) => getNextText(session, Array.from(session.typedWords)),
    });

    setLive(null);
    showSession();
  }, [getNextText, settingsRef, showSession]);

  const typeText = useCallback(
    (input: string) => {
      for (const char of input) sessionRef.current?.type(char, Date.now());
      showSession();
    },
    [showSession],
  );

  const erase = useCallback(
    (count = 1) => {
      for (let i = 0; i < count; i++) sessionRef.current?.erase(Date.now());
      showSession();
    },
    [showSession],
  );

  const eraseWord = useCallback(() => {
    sessionRef.current?.eraseWord(Date.now());
    showSession();
  }, [showSession]);

  const getResult = useCallback(() => sessionRef.current?.getResult() ?? null, []);
  //#endregion

  const resetRef = useRefState(reset);

  useEffect(() => {
    resetRef.current();
  }, [
    resetRef,
    errorMode,
    useNumbers,
    usePunctuation,
    useSymbols,
    wordFrequency,
    wordsPerSession,
  ]);

  /* The first text is generated before the history arrives. Replace it once
   * the history is known, but never under a user who has started typing. */
  useEffect(() => {
    if (!historyStats.data) return;
    if (sessionRef.current?.getView().isStarted) return;

    resetRef.current();
  }, [historyStats.data, resetRef]);

  useEffect(() => {
    if (!view.isStarted) return;

    const id = setInterval(() => {
      sessionRef.current?.tick(Date.now());
      setLive(sessionRef.current?.getResult() ?? null);
    }, 1000);

    return () => clearInterval(id);
  }, [view.isStarted]);

  const value = useMemo<ITrainContext>(
    () => ({ view, live, typeText, erase, eraseWord, reset, getResult }),
    [view, live, typeText, erase, eraseWord, reset, getResult],
  );

  return <TrainContext.Provider value={value}>{children}</TrainContext.Provider>;
};

export function useTrain() {
  return useContext(TrainContext);
}
