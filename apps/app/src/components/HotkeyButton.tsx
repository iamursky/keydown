import type { FC, HTMLAttributes, ReactNode } from "react";

import { clsx } from "clsx";

type THotkeyButtonProps = HTMLAttributes<HTMLDivElement> & {
  buttonText: string;
  labelText: string;
  buttonIcon?: ReactNode;
  className?: string;
};

export const HotkeyButton: FC<THotkeyButtonProps> = ({
  buttonText,
  labelText,
  buttonIcon,
  className,
  ...props
}) => (
  <div className={clsx("relative", className)} {...props}>
    <kbd className="kbd border-base-content/30 text-base-content/50 flex h-10 gap-1">
      {buttonIcon}
      <span>{buttonText}</span>
    </kbd>
    <span className="text-base-content/50 absolute -bottom-1 left-1/2 z-1 -translate-x-1/2 translate-y-full text-xs tracking-wide whitespace-nowrap">
      {labelText}
    </span>
  </div>
);
