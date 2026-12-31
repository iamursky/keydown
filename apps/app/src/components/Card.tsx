import type { Icon } from "@tabler/icons-react";
import type { FC, HTMLAttributes, ReactNode } from "react";

import { clsx } from "clsx";

type TCardProps = Omit<HTMLAttributes<HTMLDivElement>, "title"> & {
  icon: Icon;
  title: ReactNode;
  action?: ReactNode;
};

export const Card: FC<TCardProps> = ({
  title,
  icon: Icon,
  action,
  children,
  className,
  ...props
}) => (
  <div className={clsx("card bg-base-100", className)} {...props}>
    <div className="card-body flex flex-col gap-5 p-5 text-base md:p-6">
      <div className="flex min-h-8 items-center gap-2.5">
        <Icon size={20} aria-hidden="true" className="text-base-content/65 shrink-0" />
        <h3 className="flex-1 text-base font-semibold">{title}</h3>
        {action}
      </div>
      <div className="flex flex-1 flex-col gap-4">{children}</div>
    </div>
  </div>
);
