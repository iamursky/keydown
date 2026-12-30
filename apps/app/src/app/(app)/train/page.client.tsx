"use client";

import type { TSessionStats } from "@/types/stats";
import type { IAuthUser } from "@keydown/schemas";
import type { FC, InputEvent } from "react";

import { clsx } from "clsx";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef } from "react";
import { IconArrowBack } from "@tabler/icons-react";
import { useQueryClient } from "@tanstack/react-query";

import { useUserProfile } from "@/api/getUserProfile";
import { useUpdateStats } from "@/api/updateStats";
import { HotkeyButton } from "@/components/HotkeyButton";
import { LegalFooter } from "@/components/LegalFooter";
import { DEFAULT_HIGHLIGHT_ERRORS, DEFAULT_WORDS_PER_SESSION } from "@/constants/profile";
import { queryKeys } from "@/constants/queryKeys";
import { TRAIN_INPUT_ID } from "@/constants/train";
import { UserCard } from "@/containers/UserCard";
import { useAuth } from "@/contexts/auth";
import { useTrain } from "@/contexts/train";
import { useIsDesktop } from "@/hooks/useIsDesktop";
import { useIsKeyboardOpen } from "@/hooks/useIsKeyboardOpen";
import { useRefState } from "@/hooks/useRefState";
import { generateSessionId } from "@/utils/generateSessionId";
import { getAddedText } from "@/utils/getAddedText";
import { getLocalDate } from "@/utils/localDate";
import { logError } from "@/utils/logError";
import { median } from "@/utils/median";
import { notify } from "@/utils/notify";
import {
  appendPendingSession,
  clearPendingSessions,
  loadPendingSessions,
} from "@/utils/pendingSessions";

import { HotkeysListener } from "./hotkeys";

export const CSRTrainerPage: FC = () => {
  const {
    charIndex,
    correctKeystrokes,
    elapsed,
    errorChartSnapshots,
    errorIndices,
    text,
    totalKeystrokes,
    totalWords,
    wordSnapshots,
    wpmChartSnapshots,
    computeCurrentNgrams,
    handleFinish,
    handleReset,
    handleTextInput,
  } = useTrain();

  const router = useRouter();
  const queryClient = useQueryClient();
  const { user } = useAuth();

  const userProfile = useUserProfile();
  const highlightErrors =
    userProfile.data?.preferHighlightErrors ?? DEFAULT_HIGHLIGHT_ERRORS;
  const wordsPerSession = userProfile.data?.wordsPerSession ?? DEFAULT_WORDS_PER_SESSION;

  const isDesktop = useIsDesktop();
  const isKeyboardOpen = useIsKeyboardOpen();

  const hiddenInputRef = useRef<HTMLInputElement>(null);
  const previousInputRef = useRef<string>("");

  /* Android keyboards rewrite the whole word on every tap, so only the part
   * added since the last event is new. The value is kept only while a word is
   * being composed: clearing it earlier would break the composition. */
  const handleHiddenInput = (e: InputEvent<HTMLInputElement>) => {
    const input = e.currentTarget;
    const added = getAddedText(previousInputRef.current, input.value);

    if (!e.nativeEvent.isComposing || input.value.endsWith(" ")) input.value = "";
    previousInputRef.current = input.value;

    handleTextInput(added);
  };

  //#region Reset session on page load
  const resetRef = useRefState(handleReset);

  useEffect(() => {
    resetRef.current();
  }, [resetRef]);
  //#endregion

  //#region Sync pending sessions when user logs in
  const updateStats = useUpdateStats();
  const updateStatsRef = useRefState(updateStats.mutateAsync);
  const syncedUidRef = useRef<string | null>(null);

  useEffect(() => {
    if (!user) return;
    if (syncedUidRef.current === user.uid) return;

    syncedUidRef.current = user.uid;

    async function syncPendingSessions() {
      const pending = loadPendingSessions();
      if (pending.length === 0) return;

      clearPendingSessions();

      let uploaded = 0;

      for (const session of pending) {
        try {
          await updateStatsRef.current(session);
          uploaded++;
        } catch {
          appendPendingSession(session);
        }
      }

      if (uploaded > 0) {
        notify({
          data: `Synced ${uploaded} session${uploaded > 1 ? "s" : ""}`,
        });
      }
    }

    void syncPendingSessions();
  }, [user, updateStatsRef]);
  //#endregion

  //#region Finish session: save + redirect
  const sessionStateRef = useRefState({
    correctKeystrokes,
    elapsed,
    errorChartSnapshots,
    totalKeystrokes,
    totalWords,
    wordSnapshots,
    wpmChartSnapshots,
    wordsPerSession,
    computeCurrentNgrams,
    handleFinish,
    user,
  });

  const handleFinishSession = useCallback(async () => {
    const state = sessionStateRef.current;

    if (state.totalWords < state.wordsPerSession) return;

    const ngrams = state.computeCurrentNgrams();
    const wpm = median(state.wordSnapshots.map((s) => s.wpm));
    const accuracy =
      state.totalKeystrokes > 0
        ? (state.correctKeystrokes / state.totalKeystrokes) * 100
        : 100;

    const sessionId = generateSessionId();

    const sessionData: TSessionStats = {
      id: sessionId,
      timestamp: Date.now(),
      localDate: getLocalDate(),
      duration: state.elapsed,
      wpm,
      accuracy,
      totalWords: state.totalWords,
      totalKeystrokes: state.totalKeystrokes,
      correctKeystrokes: state.correctKeystrokes,
      ngrams,
      wpmChartSnapshots: state.wpmChartSnapshots,
      errorChartSnapshots: state.errorChartSnapshots,
    };

    state.handleFinish();

    queryClient.setQueryData(queryKeys.session(sessionData.id), sessionData);

    const saved = await persistSession(sessionData, state.user, updateStatsRef.current);

    // For authed users the server-side prefetch enforces ownership and 404s
    // when the session is missing. Only navigate once the API has the
    // session so the redirect target can read it back.
    if (state.user && !saved) return;

    router.push(`/train/${sessionData.id}`);
  }, [sessionStateRef, queryClient, router, updateStatsRef]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Enter") return;
      handleFinishSession();
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [handleFinishSession]);
  //#endregion

  return (
    <div
      className="flex h-dvh flex-col p-4 md:p-8"
      onKeyDown={(e) => {
        if (e.key !== "Tab") return;
        e.preventDefault();
      }}
    >
      <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-4 md:gap-6 lg:gap-8">
        <header className="flex items-center justify-between">
          <UserCard />

          {/* Mobile session controls */}
          <div
            className={clsx("transition-opacity duration-300", {
              "opacity-0": totalWords < wordsPerSession,
              "xl:hidden": isDesktop,
            })}
          >
            <div className="relative flex items-center">
              <button
                className="btn btn-ghost btn-xs text-base-content/50 absolute right-[calc(100%+0.5rem)]"
                onKeyDown={(e) => e.preventDefault()}
                onClick={handleReset}
              >
                Reset
              </button>
              <button
                className="btn btn-outline btn-sm"
                onKeyDown={(e) => e.preventDefault()}
                onClick={handleFinishSession}
              >
                Finish
              </button>
            </div>
          </div>

          {/* Desktop Helpers */}
          <div
            className={clsx("hidden items-center gap-4 transition-opacity duration-300", {
              "opacity-0": totalWords < wordsPerSession,
              "xl:flex": isDesktop,
            })}
          >
            <HotkeyButton
              buttonText="Enter"
              buttonIcon={<IconArrowBack />}
              labelText="Finish session"
            />
            <HotkeyButton buttonText="Esc" labelText="Reset" />
          </div>
        </header>

        <div className="relative mx-auto flex w-full flex-1 items-center justify-center">
          {!isDesktop && (
            <input
              ref={hiddenInputRef}
              id={TRAIN_INPUT_ID}
              className="pointer-events-none absolute h-0 w-0 opacity-0"
              aria-label="Typing input"
              autoCapitalize="none"
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
              onInput={handleHiddenInput}
            />
          )}
          <p
            className="text-center text-xl leading-relaxed tracking-wide sm:text-2xl md:text-4xl"
            onClick={() =>
              isKeyboardOpen
                ? hiddenInputRef.current?.blur()
                : hiddenInputRef.current?.focus()
            }
          >
            {Array.from(text).map((char, ci) => (
              <span
                key={ci}
                className={clsx("transition-colors duration-150", {
                  "text-primary/35": highlightErrors
                    ? ci < charIndex && !errorIndices.has(ci)
                    : ci < charIndex,
                  "text-error/35":
                    highlightErrors && ci < charIndex && errorIndices.has(ci),
                  "text-primary": ci === charIndex && char !== " ",
                  "border-primary inline-block border-b-2 align-baseline leading-none":
                    ci === charIndex && char === " ",
                })}
              >
                {ci === charIndex && char === " " ? "\u00a0" : char}
              </span>
            ))}
          </p>
        </div>

        <LegalFooter />
        <HotkeysListener />
      </div>
    </div>
  );
};

async function persistSession(
  sessionData: TSessionStats,
  user: IAuthUser | null,
  updateStatsAsync: ReturnType<typeof useUpdateStats>["mutateAsync"],
): Promise<boolean> {
  if (!user) {
    appendPendingSession(sessionData);

    notify({
      data: (
        <p>
          {"Session is saved locally. "}
          <Link
            href="/profile/login"
            className="text-primary underline decoration-dashed"
          >
            Log in
          </Link>
          {" to sync."}
        </p>
      ),
    });

    return false;
  }

  try {
    await updateStatsAsync(sessionData);
    return true;
  } catch (error) {
    appendPendingSession(sessionData);

    notify({
      data: "Couldn't save session. It's saved locally and will be synced when the issue is resolved.",
    });

    if (error instanceof Error) {
      logError({
        error: { message: error.message, stack: error.stack },
        context: {
          uid: user.uid,
          data: JSON.stringify(sessionData),
          url: typeof window !== "undefined" ? window.location.href : "",
        },
      });
    }

    return false;
  }
}
