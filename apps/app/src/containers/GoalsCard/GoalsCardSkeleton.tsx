import type { FC } from "react";

import { IconGauge, IconPercentage, IconTargetArrow } from "@tabler/icons-react";

import { Card } from "@/components/Card";
import { RangeSkeleton } from "@/components/Range";
import {
  ACCURACY_GOAL_MAX,
  ACCURACY_GOAL_MIN,
  WPM_GOAL_MAX,
  WPM_GOAL_MIN,
} from "@/constants/profile";

export const GoalsCardSkeleton: FC = () => (
  <Card icon={IconTargetArrow} title="Goals">
    <RangeSkeleton
      icon={IconGauge}
      label="WPM Goal"
      minLabel={String(WPM_GOAL_MIN)}
      maxLabel={String(WPM_GOAL_MAX)}
    />
    <RangeSkeleton
      icon={IconPercentage}
      label="Accuracy Goal"
      minLabel={`${ACCURACY_GOAL_MIN}%`}
      maxLabel={`${ACCURACY_GOAL_MAX}%`}
    />
  </Card>
);
