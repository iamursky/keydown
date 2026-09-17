"use client";

import type { TUpdateProfile } from "@/types/profile";
import type { FC } from "react";

import { IconGauge, IconPercentage, IconTargetArrow } from "@tabler/icons-react";

import { useUserProfile } from "@/api/getUserProfile";
import { useUpdateProfile } from "@/api/updateProfile";
import { Card } from "@/components/Card";
import { Range } from "@/components/Range";
import {
  ACCURACY_GOAL_MAX,
  ACCURACY_GOAL_MIN,
  ACCURACY_GOAL_STEP,
  DEFAULT_ACCURACY_GOAL,
  DEFAULT_WPM_GOAL,
  WPM_GOAL_MAX,
  WPM_GOAL_MIN,
  WPM_GOAL_STEP,
} from "@/constants/profile";
import { useAuth } from "@/contexts/auth";
import { useServerState } from "@/hooks/useServerState";

export const GoalsCard: FC = () => {
  const userProfile = useUserProfile();
  const updateUserProfile = useUpdateProfile();
  const { user } = useAuth();

  // Anonymous visitors (e.g. on a session result page) have no profile to save to.
  const saveProfile = (data: TUpdateProfile) => {
    if (user) updateUserProfile.mutate(data);
  };

  const [wpmGoal, setWpmGoal] = useServerState<number>(
    userProfile.data?.wpmGoal,
    DEFAULT_WPM_GOAL,
    (wpmGoal) => saveProfile({ wpmGoal }),
  );

  const [accuracyGoal, setAccuracyGoal] = useServerState<number>(
    userProfile.data?.accuracyGoal,
    DEFAULT_ACCURACY_GOAL,
    (accuracyGoal) => saveProfile({ accuracyGoal }),
  );

  return (
    <Card icon={IconTargetArrow} title="Goals">
      <Range
        showValue
        icon={IconGauge}
        label="WPM Goal"
        minLabel={String(WPM_GOAL_MIN)}
        maxLabel={String(WPM_GOAL_MAX)}
        min={WPM_GOAL_MIN}
        max={WPM_GOAL_MAX}
        step={WPM_GOAL_STEP}
        value={wpmGoal}
        onChange={(e) => setWpmGoal(Number(e.target.value))}
      />
      <Range
        showValue
        valueSuffix="%"
        icon={IconPercentage}
        label="Accuracy Goal"
        minLabel={`${ACCURACY_GOAL_MIN}%`}
        maxLabel={`${ACCURACY_GOAL_MAX}%`}
        min={ACCURACY_GOAL_MIN}
        max={ACCURACY_GOAL_MAX}
        step={ACCURACY_GOAL_STEP}
        value={accuracyGoal}
        onChange={(e) => setAccuracyGoal(Number(e.target.value))}
      />
    </Card>
  );
};
