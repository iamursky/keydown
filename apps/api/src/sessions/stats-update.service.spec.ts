import type { TSessionStats } from "@keydown/schemas";
import type { Firestore } from "firebase-admin/firestore";

import { FieldValue } from "firebase-admin/firestore";
import { describe, expect, it } from "vitest";

import { StatsUpdateService } from "./stats-update.service.js";

/* Minimal in-memory Firestore fake covering exactly the surface
 * StatsUpdateService touches: collection().doc() chains, plain doc.set()
 * and runTransaction with tx.get / tx.set. Every write is recorded
 * verbatim (FieldValue sentinels included) and applied to the store with
 * top-level merge semantics, so a second recordSession reads the ngram
 * maps the first one wrote. */

interface IWriteCall {
  path: string;
  data: Record<string, unknown>;
  options: { merge?: boolean } | undefined;
  transactional: boolean;
}

interface IFakeSnapshot {
  exists: boolean;
  data(): Record<string, unknown> | undefined;
}

interface IFakeQueryDoc {
  get(field: string): unknown;
}

class FakeFirestore {
  readonly store = new Map<string, Record<string, unknown>>();
  readonly writes: IWriteCall[] = [];

  collection(name: string): FakeCollection {
    return new FakeCollection(this, name);
  }

  async runTransaction<T>(fn: (tx: FakeTransaction) => Promise<T>): Promise<T> {
    return fn(new FakeTransaction(this));
  }

  seed(path: string, data: Record<string, unknown>): void {
    this.store.set(path, data);
  }

  apply(
    path: string,
    data: Record<string, unknown>,
    options: { merge?: boolean } | undefined,
    transactional: boolean,
  ): void {
    this.writes.push({ path, data, options, transactional });
    const existing = options?.merge ? (this.store.get(path) ?? {}) : {};
    this.store.set(path, { ...existing, ...data });
  }

  asFirestore(): Firestore {
    return this as unknown as Firestore;
  }
}

class FakeCollection {
  constructor(
    private readonly root: FakeFirestore,
    readonly path: string,
  ) {}

  doc(id: string): FakeDoc {
    return new FakeDoc(this.root, `${this.path}/${id}`);
  }

  /* Only the "all days with a date" query is used. */
  where(): FakeCollection {
    return this;
  }

  select(): FakeCollection {
    return this;
  }

  get docs(): IFakeQueryDoc[] {
    return [...this.root.store]
      .filter(([path, data]) => path.startsWith(`${this.path}/`) && "date" in data)
      .map(([, data]) => ({ get: (field: string) => data[field] }));
  }
}

class FakeDoc {
  constructor(
    private readonly root: FakeFirestore,
    readonly path: string,
  ) {}

  collection(name: string): FakeCollection {
    return new FakeCollection(this.root, `${this.path}/${name}`);
  }

  async set(data: Record<string, unknown>): Promise<void> {
    this.root.apply(this.path, data, undefined, false);
  }
}

class FakeTransaction {
  constructor(private readonly root: FakeFirestore) {}

  async get(ref: FakeDoc | FakeCollection): Promise<IFakeSnapshot | FakeCollection> {
    if (ref instanceof FakeCollection) return ref;

    const data = this.root.store.get(ref.path);
    return { exists: data !== undefined, data: () => data };
  }

  set(ref: FakeDoc, data: Record<string, unknown>, options?: { merge?: boolean }): void {
    this.root.apply(ref.path, data, options, true);
  }
}

const UID = "user-1";
const DATE_KEY = "2026-01-15";
const DAILY_PATH = `users/${UID}/statistics/${DATE_KEY}`;
const ALL_TIME_PATH = `users/${UID}/statistics/ngrams`;
const USER_PATH = `users/${UID}`;

function makeSession(overrides: Partial<TSessionStats> = {}): TSessionStats {
  return {
    id: "session-1",
    timestamp: Date.UTC(2026, 0, 15, 12, 0, 0),
    totalWords: 50,
    totalKeystrokes: 250,
    correctKeystrokes: 240,
    wpm: 100,
    accuracy: 96,
    duration: 30,
    ngrams: [{ ngram: "th" }, { ngram: "he" }],
    wpmChartSnapshots: [{ second: 1, wpm: 90 }],
    errorChartSnapshots: [{ second: 2, word: "the", ngram: "th" }],
    ...overrides,
  };
}

function build(): { firestore: FakeFirestore; service: StatsUpdateService } {
  const firestore = new FakeFirestore();
  const service = new StatsUpdateService(firestore.asFirestore());
  return { firestore, service };
}

function writesTo(firestore: FakeFirestore, path: string): IWriteCall[] {
  return firestore.writes.filter((write) => write.path === path);
}

function lastWriteTo(firestore: FakeFirestore, path: string): IWriteCall {
  const writes = writesTo(firestore, path);
  const last = writes[writes.length - 1];
  if (!last) throw new Error(`no write recorded at ${path}`);
  return last;
}

function expectIncrement(value: unknown, operand: number): void {
  expect(value).toBeInstanceOf(FieldValue);
  expect((value as FieldValue).isEqual(FieldValue.increment(operand))).toBe(true);
}

describe("StatsUpdateService.recordSession", () => {
  it("writes the session doc with the full payload", async () => {
    const { firestore, service } = build();
    const session = makeSession();

    await service.recordSession(UID, session);

    const write = lastWriteTo(firestore, `users/${UID}/sessions/${session.id}`);
    expect(write.transactional).toBe(false);
    expect(write.options).toBeUndefined();
    expect(write.data).toEqual(session);
  });

  it("first session of the day creates the daily doc with increments and ngrams", async () => {
    const { firestore, service } = build();

    await service.recordSession(UID, makeSession());

    const daily = lastWriteTo(firestore, DAILY_PATH);
    expect(daily.transactional).toBe(true);
    expect(daily.options).toEqual({ merge: true });
    expect(daily.data.id).toBe(DATE_KEY);
    expect(daily.data.date).toBe(DATE_KEY);
    expectIncrement(daily.data.sessionCount, 1);
    expectIncrement(daily.data.totalWords, 50);
    expectIncrement(daily.data.totalKeystrokes, 250);
    expectIncrement(daily.data.correctKeystrokes, 240);
    expectIncrement(daily.data.wpmSum, 100);
    expectIncrement(daily.data.accuracySum, 96);
    expectIncrement(daily.data.durationSum, 30);
    expect(daily.data.ngrams).toEqual({ th: { count: 1 }, he: { count: 1 } });

    const allTime = lastWriteTo(firestore, ALL_TIME_PATH);
    expect(allTime.transactional).toBe(true);
    expect(allTime.options).toEqual({ merge: true });
    expect(allTime.data).toEqual({
      ngrams: { th: { count: 1 }, he: { count: 1 } },
    });
  });

  it("second session merges ngram counts into the all-time and daily maps", async () => {
    const { firestore, service } = build();

    await service.recordSession(UID, makeSession());
    await service.recordSession(
      UID,
      makeSession({
        id: "session-2",
        ngrams: [{ ngram: "th" }, { ngram: "is" }],
      }),
    );

    const expected = { th: { count: 2 }, he: { count: 1 }, is: { count: 1 } };
    expect(lastWriteTo(firestore, ALL_TIME_PATH).data).toEqual({
      ngrams: expected,
    });
    expect(lastWriteTo(firestore, DAILY_PATH).data.ngrams).toEqual(expected);
  });

  it("counts slow ngrams per day only", async () => {
    const { firestore, service } = build();
    const slowNgrams = [{ ngram: "qu", ms: 400 }];

    await service.recordSession(UID, makeSession({ ngrams: [], slowNgrams }));
    await service.recordSession(UID, makeSession({ id: "session-2", ngrams: [], slowNgrams }));

    expect(lastWriteTo(firestore, DAILY_PATH).data.slowNgrams).toEqual({ qu: { count: 2 } });
    expect(writesTo(firestore, ALL_TIME_PATH)).toEqual([]);
  });

  it("empty-ngrams session writes no ngrams key and never touches the all-time doc", async () => {
    const { firestore, service } = build();

    await service.recordSession(UID, makeSession({ ngrams: [] }));

    expect(writesTo(firestore, ALL_TIME_PATH)).toEqual([]);
    const daily = lastWriteTo(firestore, DAILY_PATH);
    expect("ngrams" in daily.data).toBe(false);
  });

  it("computes rolling averages exactly as (old * n + new) / (n + 1)", async () => {
    const { firestore, service } = build();
    firestore.seed(USER_PATH, {
      totalSessions: 4,
      avgWpm: 80,
      avgAccuracy: 90,
    });

    await service.recordSession(UID, makeSession({ wpm: 100, accuracy: 95 }));

    const user = lastWriteTo(firestore, USER_PATH);
    expect(user.transactional).toBe(true);
    expect(user.options).toEqual({ merge: true });
    expect(user.data.totalSessions).toBe(5);
    expect(user.data.avgWpm).toBe((80 * 4 + 100) / 5);
    expect(user.data.avgWpm).toBe(84);
    expect(user.data.avgAccuracy).toBe((90 * 4 + 95) / 5);
    expect(user.data.avgAccuracy).toBe(91);
    expectIncrement(user.data.totalWords, 50);
  });

  it("starts a streak with the first session", async () => {
    const { firestore, service } = build();

    await service.recordSession(UID, makeSession());

    expect(lastWriteTo(firestore, USER_PATH).data.streak).toEqual({
      current: 1,
      longest: 1,
      lastDate: DATE_KEY,
    });
  });

  it("builds the streak from the history when the profile has none", async () => {
    const { firestore, service } = build();
    firestore.seed(`users/${UID}/statistics/2026-01-13`, { date: "2026-01-13" });
    firestore.seed(`users/${UID}/statistics/2026-01-14`, { date: "2026-01-14" });
    firestore.seed(ALL_TIME_PATH, { ngrams: {} });

    await service.recordSession(UID, makeSession());

    expect(lastWriteTo(firestore, USER_PATH).data.streak).toEqual({
      current: 3,
      longest: 3,
      lastDate: DATE_KEY,
    });
  });

  it("counts the session towards the day in the user's time zone", async () => {
    const { firestore, service } = build();
    firestore.seed(USER_PATH, {
      streak: { current: 4, longest: 9, lastDate: "2026-01-15" },
    });

    await service.recordSession(UID, makeSession({ localDate: "2026-01-16" }));

    expect(writesTo(firestore, `users/${UID}/statistics/2026-01-16`)).toHaveLength(1);
    expect(lastWriteTo(firestore, USER_PATH).data.streak).toEqual({
      current: 5,
      longest: 9,
      lastDate: "2026-01-16",
    });
  });

  it("starts averages from the session values when the user doc does not exist", async () => {
    const { firestore, service } = build();

    await service.recordSession(UID, makeSession({ wpm: 72, accuracy: 88.5 }));

    const user = lastWriteTo(firestore, USER_PATH);
    expect(user.data.totalSessions).toBe(1);
    expect(user.data.avgWpm).toBe(72);
    expect(user.data.avgAccuracy).toBe(88.5);
  });
});
