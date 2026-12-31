import type { FC } from "react";

import { IconKeyboard } from "@tabler/icons-react";

import { Card } from "@/components/Card";
import { KeyHeatmapSkeleton } from "@/components/KeyHeatmap";

export const KeyHeatmapCardSkeleton: FC = () => (
  <Card icon={IconKeyboard} title="Mistyped keys">
    <KeyHeatmapSkeleton />
  </Card>
);
