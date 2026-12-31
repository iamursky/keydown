"use client";

import type { TSessionStats } from "@/types/stats";
import type { TCharMark } from "@/utils/TypingSession";
import type { IAuthUser } from "@keydown/schemas";
import type { FC, InputEvent } from "react";

import { clsx } from "clsx";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef } from "react";
import { IconArrowBack } from "@tabler/icons-react";
import { useQueryClient } from "@tanstack/react-query";

import { useUpdateStats } from "@/api/updateStats";
import { HotkeyButton } from "@/components/HotkeyButton";
import { LegalFooter } from "@/components/LegalFooter";
import { LEARN_PARAM } from "@/constants/learning";
import { queryKeys } from "@/constants/queryKeys";
import { TRAIN_INPUT_ID } from "@/constants/train";
import { LearningProgress } from "@/containers/LearningProgress";
import { TrainKeyboard } from "@/containers/TrainKeyboard";
import { TrainSettings } from "@/containers/TrainSettings";
import { UserCard } from "@/containers/UserCard";
import { useAuth } from "@/contexts/auth";
import { useTrain } from "@/contexts/train";
import { useIsDesktop } from "@/hooks/useIsDesktop";
import { useIsKeyboardOpen } from "@/hooks/useIsKeyboardOpen";
import { usePreferences } from "@/hooks/usePreferences";
import { useRefState } from "@/hooks/useRefState";
import { generateSessionId } from "@/utils/generateSessionId";
import { getTextChange } from "@/utils/getTextChange";
import { isTextField } from "@/utils/isTextField";
import { getLocalDate } from "@/utils/localDate";
import { logError } from "@/utils/logError";
import { notify } from "@/utils/notify";
import {
  appendPendingSession,
  clearPendingSessions,
  loadPendingSessions,
} from "@/utils/pendingSessions";

import { HotkeysListener } from "./hotkeys";

export const CSRTrainerPage: FC = () => {
  const {
    view,
    live,
    emptyReason,
    erase,
    eraseWord,
    getResult,
    reset,
    saveProgress,
    typeText,
  } = useTrain();
  const { text, marks, isBlocked, isStarted, totalWords } = view;

  const router = useRouter();
  const queryClient = useQueryClient();
  const { user, loading } = useAuth();

  const { preferences, updatePreferences } = usePreferences();
  const { highlightErrors, practiceMode, showKeyboard, wordsPerSession } = preferences;

  const longTextLength = showKeyboard ? LONG_TEXT_LENGTH_WITH_KEYBOARD : LONG_TEXT_LENGTH;
  const hasLines = text.includes("\n");
  const canFinish = totalWords >= wordsPerSession;

  const isDesktop = useIsDesktop();
  const isKeyboardOpen = useIsKeyboardOpen();

  const textRef = useRef<HTMLParagraphElement>(null);
  const hiddenInputRef = useRef<HTMLInputElement>(null);
  const previousInputRef = useRef<string>("");

  /* Android keyboards rewrite the whole word on every tap, so only the part
   * added since the last event is new. The value is kept only while a word is
   * being composed: clearing it earlier would break the composition. */
  const handleHiddenInput = (e: InputEvent<HTMLInputElement>) => {
    const input = e.currentTarget;
    const { added, erased } = getTextChange(previousInputRef.current, input.value);

    if (!e.nativeEvent.isComposing || input.value.endsWith(" ")) input.value = "";
    previousInputRef.current = input.value;

    if (erased > 0) erase(erased);
    if (added) typeText(added);
  };

  //#region Keep the current line in sight when the text scrolls
  const position = marks.length;

  useEffect(() => {
    const container = textRef.current;
    const char = container?.querySelectorAll<HTMLElement>("[data-char]")[position];

    if (!container || !char) return;

    const middle = char.offsetTop - (container.clientHeight - char.offsetHeight) / 2;

    container.scrollTo({ top: middle, behavior: "smooth" });
  }, [position, text]);
  //#endregion

  //#region Typing on a physical keyboard
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isTextField(e.target)) return;

      if (e.key === "Backspace") {
        e.preventDefault();

        return e.ctrlKey || e.altKey || e.metaKey ? eraseWord() : erase();
      }

      /* Windows reports AltGr, which types symbols on many layouts, as Ctrl+Alt. */
      const isShortcut =
        (e.ctrlKey || e.metaKey) && !e.getModifierState("AltGraph") && !e.altKey;

      if (e.key.length > 1 || isShortcut) return;

      /* Stops the browser from scrolling on space or searching on "/", and
       * keeps the character out of the hidden mobile input, whose input event
       * would count the same key twice. Android sends no usable `key`, so its
       * characters arrive through that input instead. */
      e.preventDefault();

      if (!e.repeat) typeText(e.key);
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [erase, eraseWord, typeText]);
  //#endregion

  //#region Links from other pages can turn on Learn
  const updatePreferencesRef = useRefState(updatePreferences);

  useEffect(() => {
    if (loading) return;
    if (!new URLSearchParams(window.location.search).has(LEARN_PARAM)) return;

    updatePreferencesRef.current({ practiceMode: "learn", showKeyboard: true });
    router.replace("/train");
  }, [loading, router, updatePreferencesRef]);
  //#endregion

  //#region Reset session on page load
  useEffect(() => {
    reset();
  }, [reset]);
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
  const isSavingRef = useRef(false);
  const isLineEndRef = useRefState(text[marks.length] === "\n");
  const finishStateRef = useRefState({ canFinish, user });

  const handleFinishSession = useCallback(async () => {
    const { canFinish, user } = finishStateRef.current;
    const result = getResult();

    if (!canFinish || !result || isSavingRef.current) return;

    isSavingRef.current = true;

    const sessionData: TSessionStats = {
      id: generateSessionId(),
      timestamp: Date.now(),
      localDate: getLocalDate(),
      ...result,
    };

    queryClient.setQueryData(queryKeys.session(sessionData.id), sessionData);

    const saved = await persistSession(sessionData, user, updateStatsRef.current);

    isSavingRef.current = false;

    // For authed users the server-side prefetch enforces ownership and 404s
    // when the session is missing. Only navigate once the API has the
    // session so the redirect target can read it back.
    if (user && !saved) return reset();

    const newLetter = saveProgress();
    if (newLetter) notify({ data: `New letter: ${newLetter.toUpperCase()}` });

    router.push(`/train/${sessionData.id}`);
  }, [
    finishStateRef,
    getResult,
    queryClient,
    reset,
    router,
    saveProgress,
    updateStatsRef,
  ]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Enter" || isTextField(e.target)) return;

      /* At the end of a line of code Enter is a character of the text. */
      if (isLineEndRef.current) {
        e.preventDefault();
        if (!e.repeat) typeText("\n");
        return;
      }

      handleFinishSession();
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [handleFinishSession, isLineEndRef, typeText]);
  //#endregion

  return (
    <div
      className="flex h-dvh flex-col p-4 md:p-8"
      onKeyDown={(e) => {
        if (e.key !== "Tab" || isTextField(e.target)) return;
        e.preventDefault();
      }}
    >
      <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-4 md:gap-6 lg:gap-8">
        <header className="flex items-center justify-between">
          <UserCard />

          {/* Mobile session controls */}
          <div
            className={clsx("transition-opacity duration-300", {
              "invisible opacity-0": !canFinish,
              "xl:hidden": isDesktop,
            })}
          >
            <div className="relative flex items-center">
              <button
                className="btn btn-ghost btn-xs text-base-content/50 absolute right-[calc(100%+0.5rem)]"
                onKeyDown={(e) => e.preventDefault()}
                onClick={reset}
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
              "invisible opacity-0": !canFinish,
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

        <div
          className={clsx("flex flex-col gap-4 transition-opacity duration-300", {
            "invisible opacity-0": isStarted,
          })}
        >
          <TrainSettings />
          {practiceMode === "learn" && <LearningProgress />}
        </div>

        <div className="relative mx-auto flex w-full flex-1 flex-col items-center justify-center gap-4">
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
            ref={textRef}
            className={clsx(
              "relative leading-relaxed",
              hasLines ? "font-mono whitespace-pre-wrap" : "text-center tracking-wide",
              getTextSize(hasLines, text.length > longTextLength),
              /* Leaves room for the keyboard under a long text. */
              {
                "overflow-y-auto [scrollbar-width:none]": showKeyboard || hasLines,
                "max-h-[24dvh]": showKeyboard,
                "max-h-[50dvh]": hasLines && !showKeyboard,
              },
            )}
            onClick={() =>
              isKeyboardOpen
                ? hiddenInputRef.current?.blur()
                : hiddenInputRef.current?.focus()
            }
          >
            {splitByWords(text).map(({ start, chars }) => (
              /* A line must not break inside of "->" or "../name". */
              <span
                key={start}
                className={clsx({ "whitespace-nowrap": chars.trim() !== "" })}
              >
                {Array.from(chars).map((char, i) => (
                  <TextChar
                    key={i}
                    char={char}
                    mark={marks[start + i]}
                    isCurrent={start + i === marks.length}
                    isBlocked={isBlocked}
                    highlightErrors={highlightErrors}
                  />
                ))}
              </span>
            ))}
          </p>

          {emptyReason && (
            <p className="text-base-content/50 text-center">
              {EMPTY_MESSAGES[emptyReason]}
            </p>
          )}

          <p className="text-base-content/50 h-6 text-sm tabular-nums" aria-hidden="true">
            {live &&
              `${Math.round(live.wpm)} wpm · ${Math.floor(live.accuracy)}% · ${totalWords}/${wordsPerSession}`}
          </p>

          {/* A phone has its own keyboard on the screen. */}
          {showKeyboard && !isKeyboardOpen && <TrainKeyboard />}
        </div>

        <LegalFooter />
        <HotkeysListener />
      </div>
    </div>
  );
};

interface ITextCharProps {
  char: string;
  /** Undefined until the character is typed. */
  mark?: TCharMark;
  isCurrent: boolean;
  isBlocked: boolean;
  highlightErrors: boolean;
}

const TextChar: FC<ITextCharProps> = ({
  char,
  mark,
  isCurrent,
  isBlocked,
  highlightErrors,
}) => {
  const isCurrentSpace = isCurrent && char === " ";

  if (char === "\n") {
    return (
      <span data-char className={isCurrent ? "text-primary" : "text-base-content/20"}>
        {" ↵\n"}
      </span>
    );
  }

  return (
    <span
      data-char
      className={clsx("transition-colors duration-150", {
        "text-primary/35": mark && (!highlightErrors || mark === "correct"),
        "text-error/50": highlightErrors && mark === "error",
        "text-warning/50": highlightErrors && mark === "fixed",
        "text-primary": isCurrent && !isCurrentSpace && !isBlocked,
        "text-error": isCurrent && isBlocked,
        "border-primary inline-block border-b-2 align-baseline leading-none":
          isCurrentSpace,
      })}
    >
      {isCurrentSpace ? "\u00a0" : char}
    </span>
  );
};

function getTextSize(hasLines: boolean, isLong: boolean): string {
  if (hasLines) return "text-sm sm:text-base md:text-xl";

  return isLong ? "text-base sm:text-lg md:text-2xl" : "text-xl sm:text-2xl md:text-4xl";
}

interface ITextPart {
  start: number;
  chars: string;
}

/** Splits the text into words and the spaces between them. */
function splitByWords(text: string): ITextPart[] {
  return Array.from(text.matchAll(/\s|\S+/g), (match) => ({
    start: match.index,
    chars: match[0],
  }));
}

const EMPTY_MESSAGES = {
  loading: "Opening the book...",
  error: "Couldn't open the book. Check the connection and reload the page.",
  noCustomText: "Add a text above to practice with it.",
};

/* A longer text needs a smaller font to fit on the screen. */
const LONG_TEXT_LENGTH = 350;
const LONG_TEXT_LENGTH_WITH_KEYBOARD = 150;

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
