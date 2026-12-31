import type { FC } from "react";

import { SettingButtonSkeleton } from "@/components/SettingButton";
import { SESSION_LENGTHS } from "@/constants/profile";

export const TrainSettingsSkeleton: FC = () => (
  <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-1">
    <div className="flex items-center gap-1">
      {SESSION_LENGTHS.map((length) => (
        <SettingButtonSkeleton key={length}>{length}</SettingButtonSkeleton>
      ))}
      <span className="text-base-content/65 ml-1 text-sm">words</span>
    </div>
    <div className="flex items-center gap-1">
      {["Punctuation", "Numbers", "Symbols"].map((label) => (
        <SettingButtonSkeleton key={label}>{label}</SettingButtonSkeleton>
      ))}
    </div>
    <SettingButtonSkeleton>Stop on typo</SettingButtonSkeleton>
  </div>
);
