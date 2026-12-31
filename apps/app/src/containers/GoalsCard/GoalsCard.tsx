"use client";

import type { FC } from "react";

import { IconGauge, IconPercentage, IconTargetArrow } from "@tabler/icons-react";

import { Card } from "@/components/Card";
import { Range } from "@/components/Range";
import {
  ACCURACY_GOAL_MAX,
  ACCURACY_GOAL_MIN,
  ACCURACY_GOAL_STEP,
  WPM_GOAL_MAX,
  WPM_GOAL_MIN,
  WPM_GOAL_STEP,
} from "@/constants/profile";
import { usePreferences } from "@/hooks/usePreferences";
import { useServerState } from "@/hooks/useServerState";

export const GoalsCard: FC = () => {
  const { preferences, updatePreferences } = usePreferences();

  const [wpmGoal, setWpmGoal] = useServerState<number>(preferences.wpmGoal, (wpmGoal) =>
    updatePreferences({ wpmGoal }),
  );

  const [accuracyGoal, setAccuracyGoal] = useServerState<number>(
    preferences.accuracyGoal,
    (accuracyGoal) => updatePreferences({ accuracyGoal }),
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
