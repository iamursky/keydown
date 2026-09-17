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
  <div className={clsx("card border-base-content/30 border", className)} {...props}>
    <div className="card-body flex flex-col gap-0 p-0">
      <div className="text-base-content border-base-content/30 flex items-center gap-1 border-b p-4">
        {Icon && <Icon size={20} aria-hidden="true" />}
        <h3 className="flex-1 font-semibold tracking-wide uppercase">{title}</h3>
        {action}
      </div>
      <div className="flex flex-1 flex-col gap-4 p-4">{children}</div>
    </div>
  </div>
);
