import type { FC, ReactNode } from "react";

import { clsx } from "clsx";

interface ISettingButtonProps {
  isActive: boolean;
  title?: string;
  onClick: () => void;
  children: ReactNode;
}

/** One choice in the trainer settings. */
export const SettingButton: FC<ISettingButtonProps> = ({
  isActive,
  title,
  onClick,
  children,
}) => (
  <button
    type="button"
    aria-pressed={isActive}
    title={title}
    className={clsx(
      "h-8 cursor-pointer rounded-md px-2 text-sm whitespace-nowrap transition-colors",
      isActive
        ? "text-primary font-medium"
        : "text-base-content/65 hover:text-base-content",
    )}
    /* Keep the focus where it is: a focused button would react to the space bar. */
    onMouseDown={(e) => e.preventDefault()}
    onClick={onClick}
  >
    {children}
  </button>
);
