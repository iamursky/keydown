import { z } from "zod";

/** The ids of a layout in Oryx, the configurator of ZSA keyboards. */
export const OryxIdSchema = z.string().regex(/^[A-Za-z0-9]{1,16}$/);

/** The keyboards we can draw, as Oryx names them. */
export const ZsaGeometrySchema = z.enum([
  "moonlander",
  "voyager",
  "wireless-voyager",
  "ergodox-ez",
  "ergodox-ez-st",
  "planck-ez",
]);

export type TZsaGeometry = z.infer<typeof ZsaGeometrySchema>;

const ZsaActionSchema = z.object({
  /** A QMK key code, such as KC_A or MO. */
  code: z.string(),
  /** The layer that the key switches to. */
  layer: z.number().int().nullish(),
  modifiers: z.record(z.string(), z.boolean()).nullish(),
  /** What a one-shot key holds, such as MOD_LSFT. */
  modifier: z.string().nullish(),
  /** Only whether it is there: a macro can type private things. */
  macro: z.object({}).nullish(),
});

export type TZsaAction = z.infer<typeof ZsaActionSchema>;

const ZsaKeySchema = z.object({
  tap: ZsaActionSchema.nullish(),
  hold: ZsaActionSchema.nullish(),
  doubleTap: ZsaActionSchema.nullish(),
  tapHold: ZsaActionSchema.nullish(),
  customLabel: z.string().nullish(),
  emoji: z.string().nullish(),
});

export type TZsaKey = z.infer<typeof ZsaKeySchema>;

/** What is on the keys of a ZSA keyboard, layer by layer. */
export const ZsaLayoutSchema = z.object({
  title: z.string(),
  geometry: ZsaGeometrySchema,
  layers: z.array(z.object({ title: z.string(), keys: z.array(ZsaKeySchema) })),
});

export type TZsaLayout = z.infer<typeof ZsaLayoutSchema>;
