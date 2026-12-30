"use client";

import type { TSessionStats } from "@/types/stats";
import type { FC } from "react";

import { clsx } from "clsx";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  IconArrowBack,
  IconCheck,
  IconCopy,
  IconDeviceFloppy,
  IconShare,
} from "@tabler/icons-react";

import { useSession } from "@/api/getSession";
import { useUserProfile } from "@/api/getUserProfile";
import { useShareSession } from "@/api/sharedSession";
import { HotkeyButton } from "@/components/HotkeyButton";
import { KeyHeatmapCard } from "@/components/KeyHeatmapCard";
import { LegalFooter } from "@/components/LegalFooter";
import { NgramsCard } from "@/components/NgramsCard";
import { PerformanceCard } from "@/components/PerformanceCard";
import { StatsCard } from "@/components/StatsCard";
import { DEFAULT_ACCURACY_GOAL, DEFAULT_WPM_GOAL } from "@/constants/profile";
import { GoalsCard } from "@/containers/GoalsCard";
import { PreferencesCard } from "@/containers/PreferencesCard";
import { StreakCard } from "@/containers/StreakCard";
import { UserCard } from "@/containers/UserCard";
import { useAuth } from "@/contexts/auth";
import { useIsDesktop } from "@/hooks/useIsDesktop";
import { useRefState } from "@/hooks/useRefState";
import { median } from "@/utils/median";

interface ICSRTrainSessionPageProps {
  sessionId: string;
}

export const CSRTrainSessionPage: FC<ICSRTrainSessionPageProps> = ({ sessionId }) => {
  const router = useRouter();

  const sessionQuery = useSession(sessionId);
  const session = sessionQuery.data ?? null;

  const userProfile = useUserProfile();
  const wpmGoal = userProfile.data?.wpmGoal ?? DEFAULT_WPM_GOAL;
  const accuracyGoal = userProfile.data?.accuracyGoal ?? DEFAULT_ACCURACY_GOAL;

  const ngrams = session?.ngrams ?? [];
  const totalKeystrokes = session?.totalKeystrokes ?? 0;
  const correctKeystrokes = session?.correctKeystrokes ?? 0;
  const errors = Math.max(0, totalKeystrokes - correctKeystrokes);

  const wpm = useMemo(() => {
    if (!session) return 0;
    return session.wpm || median(session.wpmChartSnapshots.map((s) => s.wpm));
  }, [session]);

  const handleNewSession = useCallback(() => {
    router.push("/train");
  }, [router]);

  //#region Hotkeys: Enter starts a new session
  const onNewSessionRef = useRefState(handleNewSession);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Enter") return;
      onNewSessionRef.current();
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onNewSessionRef]);
  //#endregion

  return (
    <div className="flex h-dvh w-full flex-col overflow-y-auto p-4 md:p-8">
      <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-4 xl:gap-8">
        <Header onNewSession={handleNewSession} session={session} />

        <div className="flex flex-1 flex-col gap-4 xl:gap-8">
          <LoginCTACard />

          <StatsCard
            loading={!session}
            wpm={wpm}
            accuracy={session?.accuracy ?? 0}
            totalWords={session?.totalWords ?? 0}
            errors={errors}
            wpmGoal={wpmGoal}
            accuracyGoal={accuracyGoal}
          />

          <StreakCard />

          <PerformanceCard
            wpmChartSnapshots={session?.wpmChartSnapshots ?? []}
            errorChartSnapshots={session?.errorChartSnapshots ?? []}
          />

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 lg:gap-8">
            <div className="flex flex-col gap-4 lg:gap-8">
              <KeyHeatmapCard ngrams={ngrams} />
              <NgramsCard ngrams={ngrams} />
            </div>
            <div className="flex flex-col gap-4 self-start lg:gap-8">
              <GoalsCard />
              <PreferencesCard />
            </div>
          </div>
        </div>

        <LegalFooter />
      </div>
    </div>
  );
};

interface IHeaderProps {
  onNewSession: () => void;
  session: TSessionStats | null;
}

const Header: FC<IHeaderProps> = ({ onNewSession, session }) => {
  const isDesktop = useIsDesktop();

  return (
    <header className="flex items-center justify-between">
      <UserCard />

      <div className="flex items-center gap-4">
        <ShareButton session={session} />

        <button
          onKeyDown={(e) => e.preventDefault()}
          onClick={onNewSession}
          className={clsx("btn btn-sm btn-outline", {
            "xl:hidden": isDesktop,
          })}
        >
          New Session
        </button>

        <button
          onKeyDown={(e) => e.preventDefault()}
          onClick={onNewSession}
          className={clsx("relative hidden", {
            "xl:block xl:opacity-100": isDesktop,
          })}
        >
          <HotkeyButton
            buttonText="Enter"
            buttonIcon={<IconArrowBack />}
            labelText="New session"
          />
        </button>
      </div>
    </header>
  );
};

interface IShareButtonProps {
  session: TSessionStats | null;
}

const ShareButton: FC<IShareButtonProps> = ({ session }) => {
  const shareSession = useShareSession();
  const [copied, setCopied] = useState(false);

  const shortId = session?.sharedShortId ?? null;

  const shareUrl = useMemo(() => {
    if (!shortId || typeof window === "undefined") return null;
    return `${window.location.origin}/s/${shortId}`;
  }, [shortId]);

  if (!session) return null;

  if (shareUrl) {
    return (
      <button
        type="button"
        onKeyDown={(e) => e.preventDefault()}
        className="btn btn-sm btn-outline"
        onClick={async () => {
          await navigator.clipboard.writeText(shareUrl);
          setCopied(true);
          setTimeout(() => setCopied(false), 1500);
        }}
      >
        {copied ? <IconCheck size={16} /> : <IconCopy size={16} />}
        {copied ? "Copied" : "Copy link"}
      </button>
    );
  }

  return (
    <button
      type="button"
      onKeyDown={(e) => e.preventDefault()}
      disabled={shareSession.isPending}
      className="btn btn-sm btn-outline border-base-content/30"
      onClick={() => shareSession.mutate(session)}
    >
      <IconShare size={16} />
      Share
    </button>
  );
};

const LoginCTACard: FC = () => {
  const { user, loading } = useAuth();

  if (loading || user) return null;

  return (
    <article className="card bg-primary/10 border-primary border">
      <div className="card-body flex-col gap-2 p-3 pl-4 sm:flex-row sm:items-center sm:justify-between sm:pl-6">
        <p className="text-primary flex items-center gap-1">
          <IconDeviceFloppy size={20} />
          Log in to save results
        </p>
        <Link href="/profile/login" className="btn btn-primary btn-xs">
          Log in / Register
        </Link>
      </div>
    </article>
  );
};
