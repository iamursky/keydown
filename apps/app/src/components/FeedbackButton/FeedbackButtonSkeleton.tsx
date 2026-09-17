import type { FC } from "react";

import { IconMessageCircle } from "@tabler/icons-react";

export const FeedbackButtonSkeleton: FC = () => (
  <div
    aria-hidden="true"
    className="btn btn-primary btn-circle btn-lg fixed right-4 bottom-4 z-40 shadow-lg"
  >
    <IconMessageCircle size={24} aria-hidden="true" />
  </div>
);
