import type { IMenuSkeletonItem } from "@/components/Menu";
import type { FC } from "react";

import {
  IconAdjustmentsHorizontalFilled,
  IconList,
  IconScanLetterA,
  IconTarget,
  IconTypography,
} from "@tabler/icons-react";

import { Card } from "@/components/Card";
import { MenuSkeleton } from "@/components/Menu";
import { RangeSkeleton } from "@/components/Range";
import { WORDS_PER_SESSION_MAX, WORDS_PER_SESSION_MIN } from "@/constants/profile";

export const PreferencesCardSkeleton: FC = () => (
  <Card icon={IconAdjustmentsHorizontalFilled} title="Preferences">
    <RangeSkeleton
      icon={IconTypography}
      label="Words"
      minLabel="Rare"
      maxLabel="Common"
    />
    <RangeSkeleton
      icon={IconList}
      label="Words per session"
      minLabel={String(WORDS_PER_SESSION_MIN)}
      maxLabel={String(WORDS_PER_SESSION_MAX)}
    />
    <MenuSkeleton items={menuItems} />
  </Card>
);

const menuItems: IMenuSkeletonItem[] = [
  {
    label: "Highlight errors",
    icon: IconScanLetterA,
  },
  {
    label: "N-gram drill mode",
    icon: IconTarget,
  },
];
