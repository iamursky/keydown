import type { FC } from "react";

import { SettingButtonSkeleton } from "@/components/SettingButton";

export const KeyboardSettingsSkeleton: FC = () => (
  <div className="flex items-center gap-1">
    <SettingButtonSkeleton>Keyboard</SettingButtonSkeleton>
    <SettingButtonSkeleton>Split</SettingButtonSkeleton>
  </div>
);
