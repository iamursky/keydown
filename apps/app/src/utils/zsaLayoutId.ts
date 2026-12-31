import type { IZsaLayoutId } from "@/api/getZsaLayout";

import { z } from "zod";
import { OryxIdSchema, ZsaGeometrySchema } from "@keydown/schemas";

import { ZSA_LAYOUT_ID_KEY } from "@/constants/storage";

const ZsaLayoutIdSchema = z.object({
  geometry: ZsaGeometrySchema,
  layoutId: OryxIdSchema,
  revisionId: OryxIdSchema,
});

/** Returns the layout of the keyboard that was connected in this browser the last time. */
export function getSavedZsaLayoutId(): IZsaLayoutId | null {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(ZSA_LAYOUT_ID_KEY) ?? "null");

    return ZsaLayoutIdSchema.safeParse(saved).data ?? null;
  } catch {
    return null;
  }
}

export function saveZsaLayoutId(id: IZsaLayoutId | null): void {
  try {
    if (id) localStorage.setItem(ZSA_LAYOUT_ID_KEY, JSON.stringify(id));
    else localStorage.removeItem(ZSA_LAYOUT_ID_KEY);
  } catch {
    /* Without storage the layout is there only while the keyboard is connected. */
  }
}
