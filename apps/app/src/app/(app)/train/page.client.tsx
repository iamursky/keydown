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
import { LegalFooter } from "@/components/LegalFooter";
import { Logo } from "@/components/Logo";
import { LEARN_PARAM } from "@/constants/learning";
import { queryKeys } from "@/constants/queryKeys";
import { TRAIN_INPUT_ID } from "@/constants/train";
import { KeyboardSettings } from "@/containers/KeyboardSettings";
import { LearningProgress } from "@/containers/LearningProgress";
import { LiveStats } from "@/containers/LiveStats";
import { TrainKeyboard } from "@/containers/TrainKeyboard";
import { TrainModes } from "@/containers/TrainModes";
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

  const keyboardSettings = (
    <div
      className={clsx("transition-opacity duration-150", {
        "invisible opacity-0": isStarted,
      })}
    >
      <KeyboardSettings />
    </div>
  );

  return (
    <div
      className="flex h-dvh flex-col p-4 md:px-8 md:py-5"
      onKeyDown={(e) => {
        if (e.key !== "Tab" || isTextField(e.target)) return;
        e.preventDefault();
      }}
    >
      <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-4">
        <header className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 md:grid md:grid-cols-[1fr_auto_1fr]">
          <Logo />

          <div
            className={clsx(
              "order-last w-full transition-opacity duration-150 md:order-none md:w-auto",
              { "invisible opacity-0": isStarted },
            )}
          >
            <TrainModes />
          </div>

          <div className="flex min-h-10 items-center gap-2 md:justify-self-end">
            {canFinish ? (
              <>
                <button
                  className="btn btn-ghost btn-sm"
                  onKeyDown={(e) => e.preventDefault()}
                  onClick={reset}
                >
                  Reset
                  {isDesktop && (
                    <kbd className="kbd kbd-sm hidden xl:inline-flex">Esc</kbd>
                  )}
                </button>
                <button
                  className="btn btn-primary btn-sm"
                  onKeyDown={(e) => e.preventDefault()}
                  onClick={handleFinishSession}
                >
                  Finish
                  {isDesktop && (
                    <IconArrowBack
                      size={18}
                      aria-hidden="true"
                      className="hidden xl:block"
                    />
                  )}
                </button>
              </>
            ) : (
              <UserCard />
            )}
          </div>
        </header>

        {/* The settings give their place to the numbers once the typing starts. */}
        <div className="grid items-center justify-items-center *:[grid-area:1/1]">
          <div
            className={clsx(
              "flex flex-col items-center gap-3 transition-opacity duration-150",
              { "invisible opacity-0": isStarted },
            )}
          >
            <TrainSettings />
            {practiceMode === "learn" && <LearningProgress />}
          </div>
          {isStarted && <LiveStats />}
        </div>

        <div className="relative mx-auto flex w-full flex-1 flex-col items-center justify-center gap-5">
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
              "relative w-full max-w-4xl font-mono leading-relaxed whitespace-pre-wrap [font-variant-ligatures:none]",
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
            <p className="text-base-content/65 text-center">
              {EMPTY_MESSAGES[emptyReason]}
            </p>
          )}

          {/* A phone has its own keyboard on the screen. */}
          {!isKeyboardOpen &&
            (showKeyboard ? (
              <TrainKeyboard>{keyboardSettings}</TrainKeyboard>
            ) : (
              keyboardSettings
            ))}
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
      <span data-char className={isCurrent ? "text-primary" : "text-base-content/30"}>
        {" ↵\n"}
      </span>
    );
  }

  return (
    <span
      data-char
      className={clsx({
        "text-base-content/45": mark && (!highlightErrors || mark === "correct"),
        "text-error underline decoration-2 underline-offset-8":
          highlightErrors && mark === "error",
        "text-warning": highlightErrors && mark === "fixed",
        /* The next character looks like the key to press. */
        "bg-primary text-primary-content": isCurrent && !isBlocked,
        "bg-error text-error-content": isCurrent && isBlocked,
      })}
    >
      {isCurrentSpace ? "\u00a0" : char}
    </span>
  );
};

function getTextSize(hasLines: boolean, isLong: boolean): string {
  if (hasLines) return "text-sm sm:text-base md:text-xl";

  return isLong ? "text-base sm:text-lg md:text-2xl" : "text-xl sm:text-2xl md:text-3xl";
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
