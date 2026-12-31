import type { IKeyboardKey } from "@/utils/keyboards";
import type { TZsaKey, TZsaLayout } from "@keydown/schemas";

import { getKeysForChar } from "@/utils/keyboards";
import { getZsaChars, getZsaLabel, isShift } from "@/utils/zsaLabels";
import { getZsaPlaces } from "@/utils/zsaPlaces";

/** Returns the keys of one layer, or null when they don't fit the keyboard. */
export function getZsaKeys(layout: TZsaLayout, layer: number): IKeyboardKey[] | null {
  const places = getZsaPlaces(layout.geometry);
  const keys = layout.layers[layer]?.keys;

  if (keys?.length !== places.length) return null;

  return places.map((place, i) => {
    const own = keys[i];
    const key = isEmpty(own) ? (layout.layers[0].keys[i] ?? own) : own;
    const chars = getZsaChars(key.tap);
    const [action, second] = [key.tap, key.hold, key.doubleTap, key.tapHold].filter(
      (action) => action != null,
    );

    return {
      ...place,
      label: key.customLabel || key.emoji || getZsaLabel(action),
      hold: (second === key.hold && getZsaLabel(second)) || undefined,
      chars,
      role: isShift(key.tap) || isShift(key.hold) ? "shift" : undefined,
      layer: key.hold?.layer ?? key.tap?.layer ?? undefined,
    };
  });
}

/**
 * Returns the keys to press for the character, as they are on the shown layer.
 * A character of another layer also needs the key that switches to it.
 */
export function getZsaKeyIdsForChar(
  layout: TZsaLayout,
  shownLayer: number,
  char: string,
): string[] {
  const otherLayers = layout.layers.map((_, i) => i).filter((i) => i !== shownLayer);

  for (const layer of [shownLayer, ...otherLayers]) {
    const ids = getKeysForChar(getZsaKeys(layout, layer) ?? [], char).map(({ id }) => id);

    if (ids.length === 0) continue;
    if (layer === shownLayer) return ids;

    const layerKey = getZsaKeys(layout, shownLayer)?.find((key) => key.layer === layer);

    return layerKey ? [...ids, layerKey.id] : ids;
  }

  return [];
}

/** On the upper layers Oryx also leaves such a key to the layer below. */
function isEmpty({
  tap,
  hold,
  doubleTap,
  tapHold,
  customLabel,
  emoji,
}: TZsaKey): boolean {
  const hasAction = [tap, hold, doubleTap, tapHold].some(
    (action) => action && (action.macro || !/^KC_TR(ANSPARENT|NS)$/.test(action.code)),
  );

  return !hasAction && !customLabel && !emoji;
}
