"use client";

import type { FC } from "react";

import Link from "next/link";
import { useParams } from "next/navigation";

import { useSharedSession } from "@/api/sharedSession";
import { KeyHeatmapCard } from "@/components/KeyHeatmapCard";
import { LegalFooter } from "@/components/LegalFooter";
import { NgramsCard } from "@/components/NgramsCard";
import { PerformanceCard } from "@/components/PerformanceCard";
import { SlowNgramsCard } from "@/components/SlowNgramsCard";
import { StatsCard } from "@/components/StatsCard";
import { SharedSessionOwnerCard } from "@/containers/SharedSessionOwnerCard";
import { getSessionWpm } from "@/utils/getSessionWpm";

export const CSRSharedSessionPage: FC = () => {
  const { sharedSessionId } = useParams<{ sharedSessionId: string }>();

  const sharedSession = useSharedSession(sharedSessionId);
  const session = sharedSession.data?.session;

  const ngrams = session?.ngrams ?? [];
  const totalKeystrokes = session?.totalKeystrokes ?? 0;
  const correctKeystrokes = session?.correctKeystrokes ?? 0;
  const errors = Math.max(0, totalKeystrokes - correctKeystrokes);

  return (
    <div className="flex h-dvh w-full flex-col overflow-y-auto p-4 md:p-8">
      <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-4 md:gap-5">
        <div className="flex items-center justify-between gap-4">
          <SharedSessionOwnerCard
            loading={!sharedSession.data}
            displayName={sharedSession.data?.ownerDisplayName ?? null}
            photoURL={sharedSession.data?.ownerPhotoURL ?? null}
          />
          <Link href="/train" className="btn btn-primary btn-sm">
            Start typing
          </Link>
        </div>

        <div className="flex flex-1 flex-col gap-4 md:gap-5">
          <StatsCard
            loading={!session}
            wpm={session ? getSessionWpm(session) : 0}
            accuracy={session?.accuracy ?? 0}
            totalWords={session?.totalWords ?? 0}
            errors={errors}
          />

          <PerformanceCard
            wpmChartSnapshots={session?.wpmChartSnapshots ?? []}
            errorChartSnapshots={session?.errorChartSnapshots ?? []}
          />

          <div className="grid grid-cols-1 gap-4 md:gap-5 lg:grid-cols-2">
            <NgramsCard ngrams={ngrams} />
            <div className="flex flex-col gap-4 self-start md:gap-5">
              <KeyHeatmapCard ngrams={ngrams} />
              <SlowNgramsCard ngrams={session?.slowNgrams ?? []} />
            </div>
          </div>
        </div>

        <LegalFooter />
      </div>
    </div>
  );
};
