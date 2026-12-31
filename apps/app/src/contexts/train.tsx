"use client";

import type { IPassagePart } from "@/utils/passages";
import type { ITypingResult, ITypingView } from "@/utils/TypingSession";
import type { TLearning, TPracticeMode } from "@keydown/schemas";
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
import { CODE_SNIPPETS } from "@/constants/codeSnippets";
import { usePreferences } from "@/hooks/usePreferences";
import { useReading } from "@/hooks/useReading";
import { useRefState } from "@/hooks/useRefState";
import { useToday } from "@/hooks/useToday";
import { generateText } from "@/utils/generateText";
import {
  getFocusLetter,
  getLearnWpm,
  getUnlockedLetters,
  START_PROGRESS,
  updateProgress,
} from "@/utils/learning";
import { EMPTY_PASSAGE, getNextPart, takePassage } from "@/utils/passages";
import { loadPendingSessions } from "@/utils/pendingSessions";
import { periodDateRange } from "@/utils/periodDateRange";
import { pickSnippet } from "@/utils/pickSnippet";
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
  /** Goes back to the first sentence of the book or of the user's text. */
  restartReading: () => void;
  /** Why there is no text to type. Null when there is one. */
  emptyReason: "loading" | "error" | "noCustomText" | null;
  getResult: () => ITypingResult | null;

  /**
   * Saves the learned letters or the place in the text, depending on the mode.
   * Returns the letter that the session opened, if any.
   */
  saveProgress: () => string | null;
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
  restartReading: () => {},
  emptyReason: null,
  getResult: () => null,
  saveProgress: () => null,
});

export const TrainProvider: FC<PropsWithChildren> = ({ children }) => {
  const [view, setView] = useState<ITypingView>(EMPTY_VIEW);
  const [live, setLive] = useState<ITypingResult | null>(null);

  const sessionRef = useRef<TypingSession | null>(null);
  const lastTypedSessionRef = useRef<TypingSession | null>(null);

  const { preferences, updatePreferences } = usePreferences();
  const {
    codeLanguage,
    errorMode,
    keyboardLayout,
    learning,
    practiceMode,
    useNumbers,
    usePunctuation,
    useSymbols,
    wordFrequency,
    wordsPerSession,
    wpmGoal,
  } = preferences;

  const { parts, position, savePosition, isError } = useReading();
  const passageRef = useRef(EMPTY_PASSAGE);
  const recentSnippetsRef = useRef<string[]>([]);

  const [historyStartDate, historyEndDate] = periodDateRange("month", useToday());
  const historyStats = useDailyStats({
    startDate: historyStartDate,
    endDate: historyEndDate,
  });

  const settingsRef = useRefState({
    errorMode,
    text: { useNumbers, usePunctuation, useSymbols, wordFrequency, wordsPerSession },
    historyDays: historyStats.data ?? [],
    practiceMode,
    codeLanguage,
    parts,
    position,
    savePosition,
    keyboardLayout,
    learning,
    learnWpm: getLearnWpm(wpmGoal),
    updatePreferences,
  });

  const showSession = useCallback(() => {
    if (sessionRef.current) setView(sessionRef.current.getView());
  }, []);

  //#region Actions
  const getNextText = useCallback(
    (session: TypingSession | null, excludeWords: string[]) => {
      const settings = settingsRef.current;
      const { historyDays, keyboardLayout, learning, learnWpm, practiceMode, text } =
        settings;

      if (practiceMode === "books" || practiceMode === "custom") {
        /* Without a session it is a new start, not a text that has ended. */
        const start = session ? passageRef.current.next : settings.position;

        passageRef.current = takePassage(
          settings.parts ?? [],
          start,
          text.wordsPerSession,
        );

        return passageRef.current.text;
      }

      const progress = learning[keyboardLayout] ?? START_PROGRESS;

      const history = {
        days: historyDays,
        sessions: loadPendingSessions(),
        now: Date.now(),
      };

      const targetNgrams = getTargetNgrams(
        (session ?? lastTypedSessionRef.current)?.ngramStats ?? new Map(),
        history,
        (session ?? lastTypedSessionRef.current)?.getSlowNgrams(),
      );

      if (practiceMode === "code") {
        const snippet = pickSnippet({
          snippets: CODE_SNIPPETS[settings.codeLanguage],
          exclude: recentSnippetsRef.current,
          ngrams: targetNgrams,
        });

        recentSnippetsRef.current = [...recentSnippetsRef.current, snippet].slice(-3);

        return snippet;
      }

      return generateText({
        ...text,
        excludeWords,
        learning:
          practiceMode === "learn"
            ? {
                letters: getUnlockedLetters(progress),
                focusLetter: getFocusLetter(progress, learnWpm),
              }
            : undefined,
        ngrams: targetNgrams,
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
      text: getNextText(null, []),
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

  const saveProgress = useCallback(() => {
    if (!sessionRef.current) return null;

    const { position, savePosition } = settingsRef.current;
    const { keyboardLayout, learning, learnWpm, practiceMode, updatePreferences } =
      settingsRef.current;

    if (practiceMode === "books" || practiceMode === "custom") {
      const { text, marks } = sessionRef.current.getView();
      const passage = passageRef.current;

      /* A finished text is replaced at once, so nothing of the new one is typed. */
      const next = getNextPart(passage, marks.length) ?? passage.start;

      if (text && next !== position) savePosition(next);
    }

    if (practiceMode !== "learn") return null;

    const progress = learning[keyboardLayout] ?? START_PROGRESS;
    const next = updateProgress(progress, sessionRef.current.keyStats, learnWpm);
    const updated: TLearning = { ...learning, [keyboardLayout]: next };

    updatePreferences({ learning: updated });

    return next.unlocked > progress.unlocked
      ? (getUnlockedLetters(next).at(-1) ?? null)
      : null;
  }, [settingsRef]);

  const restartReading = useCallback(() => {
    /* The reset below must already see the new position. */
    settingsRef.current.position = 0;
    settingsRef.current.savePosition(0);
    reset();
  }, [reset, settingsRef]);
  //#endregion

  const resetRef = useRefState(reset);

  useEffect(() => {
    resetRef.current();
  }, [
    resetRef,
    codeLanguage,
    errorMode,
    keyboardLayout,
    parts,
    practiceMode,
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

  const emptyReason = getEmptyReason(practiceMode, parts, isError);

  const value = useMemo<ITrainContext>(
    () => ({
      view,
      live,
      typeText,
      erase,
      eraseWord,
      reset,
      getResult,
      restartReading,
      emptyReason,
      saveProgress,
    }),
    [
      view,
      live,
      typeText,
      erase,
      eraseWord,
      reset,
      getResult,
      restartReading,
      emptyReason,
      saveProgress,
    ],
  );

  return <TrainContext.Provider value={value}>{children}</TrainContext.Provider>;
};

function getEmptyReason(
  practiceMode: TPracticeMode,
  parts: IPassagePart[] | null,
  isError: boolean,
): ITrainContext["emptyReason"] {
  if (practiceMode === "custom") return parts?.length ? null : "noCustomText";
  if (practiceMode !== "books" || parts) return null;

  return isError ? "error" : "loading";
}

export function useTrain() {
  return useContext(TrainContext);
}
