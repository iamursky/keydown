"use client";

import type { Dispatch, FC, PropsWithChildren, SetStateAction } from "react";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { flushSync } from "react-dom";

import { useDailyStats } from "@/api/getDailyStats";
import { useUserProfile } from "@/api/getUserProfile";
import { DEFAULT_WORD_FREQUENCY, DEFAULT_WORDS_PER_SESSION } from "@/constants/profile";
import { TRAIN_INPUT_ID, TRAIN_NGRAM_MAX } from "@/constants/train";
import { useRefState } from "@/hooks/useRefState";
import { useToday } from "@/hooks/useToday";
import { generateText } from "@/utils/generateText";
import { loadPendingSessions } from "@/utils/pendingSessions";
import { periodDateRange } from "@/utils/periodDateRange";
import { getSessionWeakNgrams, getTargetNgrams } from "@/utils/weakNgrams";

type TWordSnapshot = {
  word: string;
  wpm: number;
  accuracy: number;
};

type TNgramSnapshot = {
  ngram: string;
};

type TWpmChartSnapshot = {
  second: number;
  wpm: number;
};

type TErrorChartSnapshot = {
  second: number;
  word: string;
  ngram: string;
};

type TNgramStats = {
  attempts: number;
  errors: number;
  totalMs: number;
};

export interface ITrainContext {
  text: string;
  setText: Dispatch<SetStateAction<string>>;

  charIndex: number;
  setCharIndex: Dispatch<SetStateAction<number>>;

  errorIndices: Set<number>;
  setErrorIndices: Dispatch<SetStateAction<Set<number>>>;

  startTime: number | null;
  setStartTime: Dispatch<SetStateAction<number | null>>;

  elapsed: number;
  setElapsed: Dispatch<SetStateAction<number>>;

  totalWords: number;
  setTotalWords: Dispatch<SetStateAction<number>>;

  totalKeystrokes: number;
  setTotalKeystrokes: Dispatch<SetStateAction<number>>;

  correctKeystrokes: number;
  setCorrectKeystrokes: Dispatch<SetStateAction<number>>;

  wordSnapshots: TWordSnapshot[];
  setWordSnapshots: Dispatch<SetStateAction<TWordSnapshot[]>>;

  ngramSnapshots: TNgramSnapshot[];
  setNgramSnapshots: Dispatch<SetStateAction<TNgramSnapshot[]>>;

  wpmChartSnapshots: TWpmChartSnapshot[];
  setWpmChartSnapshots: Dispatch<SetStateAction<TWpmChartSnapshot[]>>;

  errorChartSnapshots: TErrorChartSnapshot[];
  setErrorEvents: Dispatch<SetStateAction<TErrorChartSnapshot[]>>;

  handleTextInput: (input: string) => void;
  handleFinish: () => void;
  handleReset: () => void;
  handleNewSession: () => void;
  computeCurrentNgrams: () => TNgramSnapshot[];
}

export const TrainContext = createContext<ITrainContext>({
  text: "",
  setText: (value) => value,

  charIndex: 0,
  setCharIndex: (value) => value,

  errorIndices: new Set(),
  setErrorIndices: (value) => value,

  startTime: null,
  setStartTime: (value) => value,

  elapsed: 0,
  setElapsed: (value) => value,

  correctKeystrokes: 0,
  setCorrectKeystrokes: (value) => value,

  totalKeystrokes: 0,
  setTotalKeystrokes: (value) => value,

  totalWords: 0,
  setTotalWords: (value) => value,

  wordSnapshots: [],
  setWordSnapshots: (value) => value,

  ngramSnapshots: [],
  setNgramSnapshots: (value) => value,

  wpmChartSnapshots: [],
  setWpmChartSnapshots: (value) => value,

  errorChartSnapshots: [],
  setErrorEvents: (value) => value,

  handleTextInput: () => {},
  handleFinish: () => {},
  handleReset: () => {},
  handleNewSession: () => {},
  computeCurrentNgrams: () => [],
});

export const TrainProvider: FC<PropsWithChildren> = ({ children }) => {
  const [text, setText] = useState<string>("");
  const [charIndex, setCharIndex] = useState<number>(0);
  const [errorIndices, setErrorIndices] = useState<Set<number>>(new Set());
  const [startTime, setStartTime] = useState<number | null>(null);
  const [elapsed, setElapsed] = useState<number>(0);
  const [correctKeystrokes, setCorrectKeystrokes] = useState<number>(0);
  const [totalKeystrokes, setTotalKeystrokes] = useState<number>(0);
  const [totalWords, setTotalWords] = useState<number>(0);
  const [wordSnapshots, setWordSnapshots] = useState<TWordSnapshot[]>([]);
  const [ngramSnapshots, setNgramSnapshots] = useState<TNgramSnapshot[]>([]);
  const [wpmChartSnapshots, setWpmChartSnapshots] = useState<TWpmChartSnapshot[]>([]);
  const [errorChartSnapshots, setErrorEvents] = useState<TErrorChartSnapshot[]>([]);

  const typeRef = useRef<(key: string) => void>(() => {});
  const resetRef = useRef<() => void>(() => {});
  const finishRef = useRef<() => void>(() => {});
  const newSessionRef = useRef<() => void>(() => {});

  /* One input event can carry several characters (swipe typing). Each one has
   * to see the state left by the previous one, hence the flush per character. */
  const handleTextInput = useCallback((input: string) => {
    for (const char of input) flushSync(() => typeRef.current(char));
  }, []);

  const handleFinish = useCallback(() => finishRef.current(), []);
  const handleReset = useCallback(() => resetRef.current(), []);
  const handleNewSession = useCallback(() => newSessionRef.current(), []);

  const goalsData = useUserProfile();
  const wordFrequency = goalsData.data?.wordFrequency ?? DEFAULT_WORD_FREQUENCY;
  const wordsPerSession = goalsData.data?.wordsPerSession ?? DEFAULT_WORDS_PER_SESSION;

  // ─── Ngram tracking ───────────────────────────────────────────────────────

  const ngramStatsRef = useRef<Map<string, TNgramStats>>(new Map());
  const lastCorrectTimeRef = useRef<number | null>(null);
  const lastCorrectCharsRef = useRef<string[]>([]);
  const typedWordsRef = useRef<Set<string>>(new Set());

  // ─── Settings ──────────────────────────────────────────────────────────────

  const [historyStartDate, historyEndDate] = periodDateRange("month", useToday());
  const historyStats = useDailyStats({
    startDate: historyStartDate,
    endDate: historyEndDate,
  });

  const textSettingsRef = useRefState({ wordFrequency, wordsPerSession });
  const historyDaysRef = useRefState(historyStats.data);

  useEffect(() => {
    resetRef.current();
  }, [wordsPerSession]);

  useEffect(() => {
    setText(generateText(textSettingsRef.current));
  }, [textSettingsRef]);

  // ─── Per-word tracking refs ────────────────────────────────────────────────

  const lastWordTimeRef = useRef<number | null>(null);
  const wordTotalRef = useRef<number>(0);
  const wordCorrectRef = useRef<number>(0);

  // ─── stateRef ──────────────────────────────────────────────────────────────

  const stateRef = useRefState({
    text,
    charIndex,
    startTime,
    elapsed,
    correctKeystrokes,
    totalKeystrokes,
    totalWords,
    wordsPerSession,
  });

  // ─── Keyboard handler (registered once) ────────────────────────────────────

  useEffect(() => {
    const newText = () =>
      generateText({
        ...textSettingsRef.current,
        excludeWords: Array.from(typedWordsRef.current),
        ngrams: getTargetNgrams(ngramStatsRef.current, {
          days: historyDaysRef.current ?? [],
          sessions: loadPendingSessions(),
          now: Date.now(),
        }),
      });

    const resetNgramTracking = () => {
      ngramStatsRef.current = new Map();
      lastCorrectTimeRef.current = null;
      lastCorrectCharsRef.current = [];
    };

    const reset = () => {
      typedWordsRef.current = new Set();
      setText(newText());
      setCharIndex(0);
      setStartTime(null);
      setElapsed(0);
      setCorrectKeystrokes(0);
      setTotalKeystrokes(0);
      setTotalWords(0);
      setWordSnapshots([]);
      setWpmChartSnapshots([]);
      setErrorEvents([]);
      setErrorIndices(new Set());
      resetNgramTracking();
      setNgramSnapshots([]);
      lastWordTimeRef.current = null;
      wordTotalRef.current = 0;
      wordCorrectRef.current = 0;
    };

    const finishSession = () => {
      setNgramSnapshots(toNgramSnapshots(ngramStatsRef.current));
      setStartTime(null);
    };

    resetRef.current = reset;

    finishRef.current = () => {
      const state = stateRef.current;
      if (state.startTime === null) return;
      if (state.totalWords < state.wordsPerSession) return;
      finishSession();
    };

    newSessionRef.current = () => {
      reset();
    };

    const recordNgramCorrect = (key: string) => {
      const now = Date.now();
      const buf = lastCorrectCharsRef.current;

      if (/[a-z]/i.test(key) && lastCorrectTimeRef.current !== null) {
        const ms = now - lastCorrectTimeRef.current;
        for (let n = 2; n <= TRAIN_NGRAM_MAX; n++) {
          if (buf.length < n - 1) break;
          const ngram = [...buf.slice(-(n - 1)), key].join("");
          const entry = ngramStatsRef.current.get(ngram) ?? {
            attempts: 0,
            errors: 0,
            totalMs: 0,
          };
          ngramStatsRef.current.set(ngram, {
            ...entry,
            attempts: entry.attempts + 1,
            totalMs: entry.totalMs + ms,
          });
        }
      }

      lastCorrectTimeRef.current = now;
      lastCorrectCharsRef.current =
        key === " " || !/[a-z]/i.test(key)
          ? []
          : [...buf.slice(-(TRAIN_NGRAM_MAX - 2)), key];
    };

    const recordNgramError = (expected: string): string | null => {
      const buf = lastCorrectCharsRef.current;
      if (buf.length === 0 || !/[a-z]/i.test(expected)) return null;

      let longestNgram: string | null = null;
      for (let n = 2; n <= TRAIN_NGRAM_MAX; n++) {
        if (buf.length < n - 1) break;
        const ngram = [...buf.slice(-(n - 1)), expected].join("");
        const entry = ngramStatsRef.current.get(ngram) ?? {
          attempts: 0,
          errors: 0,
          totalMs: 0,
        };
        ngramStatsRef.current.set(ngram, {
          ...entry,
          errors: entry.errors + 1,
        });
        longestNgram = ngram;
      }
      lastCorrectCharsRef.current = [];
      lastCorrectTimeRef.current = null;
      return longestNgram;
    };

    const handleTyping = (key: string, state: typeof stateRef.current) => {
      const expected = state.text[state.charIndex];

      // Space at the start of a chunk is ignored
      if (key === " " && state.charIndex === 0) return;

      // Space must be typed correctly to advance — wrong key on space is ignored
      if (key !== expected && expected === " ") return;

      const isCorrect = key === expected;

      if (isCorrect) {
        if (state.startTime === null) {
          const now = Date.now();
          setStartTime(now);
          lastWordTimeRef.current = now;
        }

        setTotalKeystrokes((n) => n + 1);
        setCorrectKeystrokes((n) => n + 1);
        wordTotalRef.current += 1;
        wordCorrectRef.current += 1;

        if (key === " ") {
          setTotalWords((n) => n + 1);

          const now = Date.now();
          const wordSecs =
            lastWordTimeRef.current !== null ? (now - lastWordTimeRef.current) / 1000 : 0;
          const wordWpm = wordSecs > 0 ? Math.round(60 / wordSecs) : 0;
          const wordAccuracy =
            wordTotalRef.current > 0
              ? (wordCorrectRef.current / wordTotalRef.current) * 100
              : 100;
          const wordEnd = state.charIndex;
          const wordStart = state.text.lastIndexOf(" ", wordEnd - 1) + 1;
          const word = state.text.slice(wordStart, wordEnd);
          typedWordsRef.current.add(word);
          setWordSnapshots((prev) => [
            ...prev,
            { wpm: wordWpm, accuracy: wordAccuracy, word },
          ]);

          lastWordTimeRef.current = now;
          wordTotalRef.current = 0;
          wordCorrectRef.current = 0;
        }

        recordNgramCorrect(key);
      } else {
        // Wrong key on non-space: record error and fall through to advance
        if (state.startTime !== null) {
          setTotalKeystrokes((n) => n + 1);
          wordTotalRef.current += 1;
        }
        setErrorIndices((prev) => new Set(prev).add(state.charIndex));
        const ngram = recordNgramError(expected);
        if (state.startTime !== null) {
          const second = Math.floor((Date.now() - state.startTime) / 1000);
          const wordStart = state.text.lastIndexOf(" ", state.charIndex - 1) + 1;
          const wordEnd = state.text.indexOf(" ", state.charIndex);
          const word = state.text.slice(wordStart, wordEnd === -1 ? undefined : wordEnd);
          setErrorEvents((prev) => [...prev, { second, word, ngram: ngram ?? "" }]);
        }
      }

      // Advance cursor (shared by both correct and incorrect paths)
      const nextChar = state.charIndex + 1;
      if (nextChar >= state.text.length) {
        if (key !== " ") {
          const now = Date.now();
          const wordSecs =
            lastWordTimeRef.current !== null ? (now - lastWordTimeRef.current) / 1000 : 0;
          const wordWpm = wordSecs > 0 ? Math.round(60 / wordSecs) : 0;
          const wordAccuracy =
            wordTotalRef.current > 0
              ? (wordCorrectRef.current / wordTotalRef.current) * 100
              : 100;
          const wordStart = state.text.lastIndexOf(" ", state.charIndex - 1) + 1;
          const word = state.text.slice(wordStart);
          typedWordsRef.current.add(word);
          setWordSnapshots((prev) => [
            ...prev,
            { wpm: wordWpm, accuracy: wordAccuracy, word },
          ]);
          setTotalWords((n) => n + 1);
          lastWordTimeRef.current = now;
          wordTotalRef.current = 0;
          wordCorrectRef.current = 0;
        }
        setText(newText());
        setCharIndex(0);
        setErrorIndices(new Set());
      } else {
        setCharIndex(nextChar);
      }
    };

    typeRef.current = (key) => handleTyping(key, stateRef.current);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key.length > 1) return;

      /* Keep the character out of the hidden mobile input, or its input event
       * would count the same key twice. Android sends no usable `key`, so its
       * characters arrive through that input instead. */
      const isTrainInput =
        e.target instanceof HTMLInputElement && e.target.id === TRAIN_INPUT_ID;
      if (isTrainInput && !e.ctrlKey && !e.metaKey) e.preventDefault();

      typeRef.current(e.key);
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [textSettingsRef, stateRef, historyDaysRef]);

  // ─── Late history ──────────────────────────────────────────────────────────

  /* The first text is generated before the history arrives. Replace it once
   * the history is known, but never under a user who has started typing. */
  useEffect(() => {
    if (!historyStats.data) return;

    const { charIndex, startTime, totalWords } = stateRef.current;
    if (startTime !== null || charIndex > 0 || totalWords > 0) return;

    resetRef.current();
  }, [historyStats.data, stateRef]);

  // ─── Timer ─────────────────────────────────────────────────────────────────

  useEffect(() => {
    if (startTime === null) return;

    const id = setInterval(() => {
      const elapsedSecs = Math.floor((Date.now() - startTime) / 1000);
      setElapsed(elapsedSecs);
      if (elapsedSecs > 0) {
        const { totalWords } = stateRef.current;
        const wpm = Math.round((totalWords / elapsedSecs) * 60);
        setWpmChartSnapshots((prev) => [...prev, { second: elapsedSecs, wpm }]);
      }
    }, 1000);

    return () => clearInterval(id);
  }, [startTime, stateRef]);

  const computeCurrentNgrams = useCallback(
    (): TNgramSnapshot[] => toNgramSnapshots(ngramStatsRef.current),
    [],
  );

  const value = useMemo<ITrainContext>(
    () => ({
      text,
      setText,

      charIndex,
      setCharIndex,

      errorIndices,
      setErrorIndices,

      startTime,
      setStartTime,

      elapsed,
      setElapsed,

      correctKeystrokes,
      setCorrectKeystrokes,

      totalKeystrokes,
      setTotalKeystrokes,

      totalWords,
      setTotalWords,

      wordSnapshots,
      setWordSnapshots,

      wpmChartSnapshots,
      setWpmChartSnapshots,

      errorChartSnapshots,
      setErrorEvents,

      ngramSnapshots,
      setNgramSnapshots,

      handleTextInput,
      handleFinish,
      handleReset,
      handleNewSession,
      computeCurrentNgrams,
    }),
    [
      text,
      charIndex,
      errorIndices,
      startTime,
      elapsed,
      correctKeystrokes,
      totalKeystrokes,
      totalWords,
      wordSnapshots,
      wpmChartSnapshots,
      errorChartSnapshots,
      ngramSnapshots,
      handleTextInput,
      handleFinish,
      handleReset,
      handleNewSession,
      computeCurrentNgrams,
    ],
  );

  return <TrainContext.Provider value={value}>{children}</TrainContext.Provider>;
};

export function useTrain() {
  return useContext(TrainContext);
}

function toNgramSnapshots(stats: Map<string, TNgramStats>): TNgramSnapshot[] {
  return getSessionWeakNgrams(stats).map((ngram) => ({ ngram }));
}
