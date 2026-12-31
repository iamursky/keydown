import type { TDailyStats, TSessionStats } from "@/types/stats";

import {
  TRAIN_HISTORY_HALF_LIFE_DAYS,
  TRAIN_HISTORY_WEIGHT,
  TRAIN_SLOW_MIN_NGRAMS,
  TRAIN_SLOW_MIN_SAMPLES,
  TRAIN_SLOW_NGRAMS_LIMIT,
  TRAIN_SLOW_RATIO,
  TRAIN_SLOW_WEIGHT,
  TRAIN_WEAK_NGRAMS_LIMIT,
} from "@/constants/train";
import { median } from "@/utils/median";

type TNgramHistoryDay = Pick<TDailyStats, "date" | "ngrams" | "slowNgrams">;

type TNgramHistorySession = Pick<TSessionStats, "timestamp" | "ngrams" | "slowNgrams">;

interface INgramErrors {
  errors: number;
}

interface INgramTiming {
  /** How many times the n-gram was typed without a pause or a mistake. */
  timed: number;
  totalMs: number;
}

export interface ISlowNgram {
  ngram: string;
  ms: number;
}

interface INgramHistory {
  days: TNgramHistoryDay[];
  sessions: TNgramHistorySession[];
  now: number;
}

/** Returns the n-grams with the most errors in the current session, worst first. */
export function getSessionWeakNgrams(
  sessionStats: ReadonlyMap<string, INgramErrors>,
): string[] {
  return pickTop(getSessionScores(sessionStats));
}

/**
 * Returns the n-grams the next text should target, worst first. Combines the
 * errors and the slow spots of the current session with the recent history.
 */
export function getTargetNgrams(
  sessionStats: ReadonlyMap<string, INgramErrors>,
  history: INgramHistory,
  slowNgrams: ISlowNgram[] = [],
): string[] {
  const scores = getSessionScores(sessionStats);

  for (const { ngram } of slowNgrams) {
    scores.set(ngram, (scores.get(ngram) ?? 0) + TRAIN_SLOW_WEIGHT);
  }

  const historyScores = getHistoryScores(history);
  const maxHistoryScore = Math.max(0, ...historyScores.values());

  for (const [ngram, score] of historyScores) {
    const weighted = (score / maxHistoryScore) * TRAIN_HISTORY_WEIGHT;
    scores.set(ngram, (scores.get(ngram) ?? 0) + weighted);
  }

  return pickTop(scores);
}

/** Returns the letter pairs that take much longer than the usual one, slowest first. */
export function getSlowNgrams(
  sessionStats: ReadonlyMap<string, INgramTiming>,
): ISlowNgram[] {
  const pairs = Array.from(sessionStats, ([ngram, { timed, totalMs }]) => ({
    ngram,
    timed,
    ms: totalMs / timed,
  })).filter(({ ngram, timed }) => ngram.length === 2 && timed > 0);

  if (pairs.length < TRAIN_SLOW_MIN_NGRAMS) return [];

  const usualMs = median(pairs.map(({ ms }) => ms));

  return pairs
    .filter(({ timed, ms }) => {
      return timed >= TRAIN_SLOW_MIN_SAMPLES && ms >= usualMs * TRAIN_SLOW_RATIO;
    })
    .sort((a, b) => b.ms - a.ms)
    .slice(0, TRAIN_SLOW_NGRAMS_LIMIT)
    .map(({ ngram, ms }) => ({ ngram, ms: Math.round(ms) }));
}

function getSessionScores(
  sessionStats: ReadonlyMap<string, INgramErrors>,
): Map<string, number> {
  const scores = new Map<string, number>();

  for (const [ngram, { errors }] of sessionStats) {
    if (errors > 0) scores.set(ngram, errors);
  }

  return scores;
}

function getHistoryScores({ days, sessions, now }: INgramHistory): Map<string, number> {
  const scores = new Map<string, number>();

  const add = (ngram: string, count: number, timestamp: number) => {
    const score = count * getRecencyWeight(timestamp, now);
    if (score > 0) scores.set(ngram, (scores.get(ngram) ?? 0) + score);
  };

  for (const day of days) {
    for (const [ngram, { count }] of Object.entries(day.ngrams ?? {})) {
      add(ngram, count, Date.parse(day.date));
    }

    for (const [ngram, { count }] of Object.entries(day.slowNgrams ?? {})) {
      add(ngram, count * TRAIN_SLOW_WEIGHT, Date.parse(day.date));
    }
  }

  for (const session of sessions) {
    for (const { ngram } of session.ngrams) add(ngram, 1, session.timestamp);

    for (const { ngram } of session.slowNgrams ?? []) {
      add(ngram, TRAIN_SLOW_WEIGHT, session.timestamp);
    }
  }

  return scores;
}

function getRecencyWeight(timestamp: number, now: number): number {
  const ageDays = Math.max(0, now - timestamp) / 86_400_000;

  return 0.5 ** (ageDays / TRAIN_HISTORY_HALF_LIFE_DAYS);
}

function pickTop(scores: Map<string, number>): string[] {
  return Array.from(scores.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, TRAIN_WEAK_NGRAMS_LIMIT)
    .map(([ngram]) => ngram);
}
