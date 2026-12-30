"use client";

import type { IMenuItem } from "@/components/Menu";
import type { FC } from "react";

import Link from "next/link";
import { IconEye, IconUserStar } from "@tabler/icons-react";
import { useQueryClient } from "@tanstack/react-query";

import { useLeaderboardMe } from "@/api/getLeaderboard";
import { useUserProfile } from "@/api/getUserProfile";
import { useUpdateProfile } from "@/api/updateProfile";
import { Card } from "@/components/Card";
import { Menu } from "@/components/Menu";
import { queryKeys } from "@/constants/queryKeys";
import { useAuth } from "@/contexts/auth";
import { getLeaderboardHint } from "@/utils/leaderboardHint";
import { notify } from "@/utils/notify";

import { LeaderboardJoinCardSkeleton } from "./LeaderboardJoinCardSkeleton";

export const LeaderboardJoinCard: FC = () => {
  const { user, loading } = useAuth();
  const queryClient = useQueryClient();
  const userProfile = useUserProfile();
  const updateProfile = useUpdateProfile();
  const me = useLeaderboardMe();

  if (loading || (user && userProfile.isPending)) return <LeaderboardJoinCardSkeleton />;

  if (!user) {
    return (
      <Card icon={IconUserStar} title="Join the leaderboard">
        <p>Log in to save your sessions and take part.</p>
        <Link href="/profile/login" className="btn btn-primary btn-sm self-start">
          Log in / Register
        </Link>
      </Card>
    );
  }

  /* While saving, show the value the user has just picked. */
  const isShown =
    (updateProfile.isPending
      ? updateProfile.variables.showOnLeaderboard
      : userProfile.data?.showOnLeaderboard) ?? false;

  const handleChange = (_item: IMenuItem, showOnLeaderboard: boolean) => {
    updateProfile.mutate(
      { showOnLeaderboard },
      {
        onSuccess: () =>
          queryClient.invalidateQueries({ queryKey: queryKeys.leaderboard() }),
        onError: () =>
          notify({ type: "error", data: "Couldn't save. Please try again later." }),
      },
    );
  };

  return (
    <Card icon={IconUserStar} title="Leaderboard">
      <Menu
        items={MENU_ITEMS}
        checkedItems={isShown ? ["show_on_leaderboard"] : []}
        onChange={handleChange}
      />

      <p className="text-base-content/50 text-sm">
        Everyone can see the leaderboard. It shows your name (
        <Link href="/profile/settings" className="link">
          {user.displayName || "Anonymous"}
        </Link>
        ), speed, and number of sessions. Never your e-mail.
      </p>

      {isShown && me.data && <p className="text-sm">{getLeaderboardHint(me.data)}</p>}
    </Card>
  );
};

const MENU_ITEMS: IMenuItem[] = [
  {
    id: "show_on_leaderboard",
    label: "Show me on the leaderboard",
    icon: IconEye,
  },
];
