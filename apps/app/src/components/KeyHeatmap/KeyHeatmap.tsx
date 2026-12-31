"use client";

import type { TKeyboardLayout, TKeyboardShape } from "@keydown/schemas";
import type { FC } from "react";

import { Keyboard } from "@/components/Keyboard";
import { getKeyboardKeys } from "@/utils/keyboards";

interface IKeyHeatmapProps {
  /** Mistakes by letter. */
  data: Record<string, number>;
  layout: TKeyboardLayout;
  shape: TKeyboardShape;
}

export const KeyHeatmap: FC<IKeyHeatmapProps> = ({ data, layout, shape }) => (
  <Keyboard keys={getKeyboardKeys(layout, shape)} mistakes={data} />
);
