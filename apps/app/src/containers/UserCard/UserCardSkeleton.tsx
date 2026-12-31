import type { FC } from "react";

export const UserCardSkeleton: FC = () => (
  <div className="flex items-center gap-3">
    <div className="avatar placeholder" aria-hidden="true">
      <div className="skeleton h-10 w-10 rounded-md" />
    </div>
    <div className="hidden flex-col gap-1 leading-none md:flex">
      <p className="skeleton h-4 w-20 rounded-md" />
      <p className="skeleton h-3 w-28 rounded-md" />
    </div>
  </div>
);
