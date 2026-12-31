import type { FC, PropsWithChildren } from "react";

export const SettingButtonSkeleton: FC<PropsWithChildren> = ({ children }) => (
  <button
    disabled
    className="text-base-content/65 h-8 rounded-md px-2 text-sm whitespace-nowrap"
  >
    {children}
  </button>
);
