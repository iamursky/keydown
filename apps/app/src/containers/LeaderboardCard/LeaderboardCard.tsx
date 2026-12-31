"use client";

import type { FC } from "react";

import { clsx } from "clsx";
import { IconTrophy } from "@tabler/icons-react";

import { useLeaderboard, useLeaderboardMe } from "@/api/getLeaderboard";
import { Card } from "@/components/Card";
import { formatDateRange } from "@/utils/formatDateRange";

import { LeaderboardCardSkeleton } from "./LeaderboardCardSkeleton";

export const LeaderboardCard: FC = () => {
  const leaderboard = useLeaderboard();
  const me = useLeaderboardMe();

  if (leaderboard.isPending) return <LeaderboardCardSkeleton />;

  if (!leaderboard.data) {
    return (
      <Card icon={IconTrophy} title="This week">
        <p className="text-base-content/65">
          The leaderboard could not be loaded. Please try again later.
        </p>
      </Card>
    );
  }

  const { entries, startDate, endDate } = leaderboard.data;

  return (
    <Card
      icon={IconTrophy}
      title="This week"
      action={
        <span className="text-base-content/65 text-sm">
          {formatDateRange(startDate, endDate)}
        </span>
      }
    >
      {entries.length === 0 ? (
        <p className="text-base-content/65">Nobody is ranked this week yet. Be first.</p>
      ) : (
        <div className="-mx-4 overflow-x-auto">
          <table className="table">
            <thead>
              <tr>
                <th className="w-12">#</th>
                <th>Name</th>
                <th className="text-right">Faster by</th>
                <th className="text-right">WPM</th>
                <th className="hidden text-right sm:table-cell">Sessions</th>
              </tr>
            </thead>
            <tbody>
              {entries.map(({ rank, displayName, gain, wpm, sessions }) => (
                <tr
                  key={rank}
                  className={clsx({ "bg-primary/10": me.data?.rank === rank })}
                >
                  <td className="text-base-content/65">{rank}</td>
                  <td className="max-w-40 truncate font-semibold sm:max-w-80">
                    {displayName ?? "Anonymous"}
                    {me.data?.rank === rank && (
                      <span className="badge badge-primary badge-sm ml-2">You</span>
                    )}
                  </td>
                  <td className="text-primary text-right text-base font-semibold whitespace-nowrap">
                    +{gain} WPM
                  </td>
                  <td className="text-right">{Math.round(wpm)}</td>
                  <td className="hidden text-right sm:table-cell">{sessions}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
};
