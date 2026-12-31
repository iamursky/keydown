import type { FC } from "react";

export const SharedSessionOwnerCardSkeleton: FC = () => (
  <div className="flex items-center gap-3">
    <div className="avatar placeholder" aria-hidden="true">
      <div className="skeleton h-10 w-10 rounded-md" />
    </div>
    <div className="flex flex-col gap-1 leading-none">
      <p className="skeleton h-4 w-20 rounded-md" />
      <p className="text-base-content/65 text-xs">Session owner</p>
    </div>
  </div>
);
