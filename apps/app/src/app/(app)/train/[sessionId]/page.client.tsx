"use client";

import type { TSessionStats } from "@/types/stats";
import type { FC } from "react";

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
import { useShareSession } from "@/api/sharedSession";
import { KeyHeatmapCard } from "@/components/KeyHeatmapCard";
import { LegalFooter } from "@/components/LegalFooter";
import { NgramsCard } from "@/components/NgramsCard";
import { PerformanceCard } from "@/components/PerformanceCard";
import { SlowNgramsCard } from "@/components/SlowNgramsCard";
import { StatsCard } from "@/components/StatsCard";
import { AppHeader } from "@/containers/AppHeader";
import { GoalsCard } from "@/containers/GoalsCard";
import { PreferencesCard } from "@/containers/PreferencesCard";
import { StreakCard } from "@/containers/StreakCard";
import { useAuth } from "@/contexts/auth";
import { useIsDesktop } from "@/hooks/useIsDesktop";
import { usePreferences } from "@/hooks/usePreferences";
import { useRefState } from "@/hooks/useRefState";
import { getSessionWpm } from "@/utils/getSessionWpm";

interface ICSRTrainSessionPageProps {
  sessionId: string;
}

export const CSRTrainSessionPage: FC<ICSRTrainSessionPageProps> = ({ sessionId }) => {
  const router = useRouter();

  const sessionQuery = useSession(sessionId);
  const session = sessionQuery.data ?? null;

  const { preferences } = usePreferences();
  const { wpmGoal, accuracyGoal } = preferences;

  const ngrams = session?.ngrams ?? [];
  const totalKeystrokes = session?.totalKeystrokes ?? 0;
  const correctKeystrokes = session?.correctKeystrokes ?? 0;
  const errors = Math.max(0, totalKeystrokes - correctKeystrokes);

  const wpm = session ? getSessionWpm(session) : 0;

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
    <div className="flex h-dvh w-full flex-col overflow-y-auto p-4 md:px-8 md:py-5">
      <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-4 md:gap-5">
        <Header onNewSession={handleNewSession} session={session} />

        <div className="flex flex-1 flex-col gap-4 md:gap-5">
          <StatsCard
            loading={!session}
            wpm={wpm}
            accuracy={session?.accuracy ?? 0}
            totalWords={session?.totalWords ?? 0}
            errors={errors}
            wpmGoal={wpmGoal}
            accuracyGoal={accuracyGoal}
          />

          <LoginCTACard />

          <StreakCard />

          <PerformanceCard
            wpmChartSnapshots={session?.wpmChartSnapshots ?? []}
            errorChartSnapshots={session?.errorChartSnapshots ?? []}
          />

          <div className="grid grid-cols-1 gap-4 md:gap-5 lg:grid-cols-[1.4fr_1fr]">
            <div className="flex flex-col gap-4 md:gap-5">
              <KeyHeatmapCard ngrams={ngrams} />
              <NgramsCard ngrams={ngrams} />
              <SlowNgramsCard ngrams={session?.slowNgrams ?? []} />
            </div>
            <div className="flex flex-col gap-4 self-start md:gap-5">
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
    <AppHeader>
      <ShareButton session={session} />

      <button
        onKeyDown={(e) => e.preventDefault()}
        onClick={onNewSession}
        className="btn btn-sm btn-primary"
      >
        <span>
          New <span className="hidden sm:inline">session</span>
        </span>
        {isDesktop && (
          <IconArrowBack size={18} aria-hidden="true" className="hidden xl:block" />
        )}
      </button>
    </AppHeader>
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
      className="btn btn-sm btn-outline"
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
    <article className="card bg-base-300">
      <div className="card-body flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <p className="flex items-center gap-2 text-base">
          <IconDeviceFloppy size={20} />
          Log in to save results
        </p>
        <Link href="/profile/login" className="btn btn-outline btn-sm">
          Log in / Register
        </Link>
      </div>
    </article>
  );
};
