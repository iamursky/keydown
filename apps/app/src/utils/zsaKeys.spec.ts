import type { TZsaKey, TZsaLayout } from "@keydown/schemas";

import { describe, expect, it } from "vitest";

import { getZsaKeyIdsForChar, getZsaKeys } from "./zsaKeys";

/* The right half of the Voyager starts at the key 26. */
const KEY_A: [number, TZsaKey] = [13, { tap: { code: "KC_A" } }];
const KEY_F: [number, TZsaKey] = [16, { tap: { code: "KC_F" } }];
const KEY_J: [number, TZsaKey] = [39, { tap: { code: "KC_J" } }];
const LAYER_KEY: [number, TZsaKey] = [
  24,
  { tap: { code: "KC_ENTER" }, hold: { code: "MO", layer: 1 } },
];
const SHIFT_KEY: [number, TZsaKey] = [51, { hold: { code: "KC_LEFT_SHIFT" } }];

const LAYOUT = makeLayout(
  [KEY_A, KEY_F, KEY_J, LAYER_KEY, SHIFT_KEY],
  [
    [13, { tap: { code: "KC_LCBR" } }],
    [16, { tap: { code: "KC_1", modifiers: { leftShift: true } } }],
    [39, { tap: { code: "KC_TRANSPARENT" } }],
  ],
);

describe("getZsaKeys", () => {
  it("knows the labels, the fingers and the home keys", () => {
    const keys = getZsaKeys(LAYOUT, 0) ?? [];
    const byLabel = (label: string) => keys.find((key) => key.label === label);

    expect(byLabel("a")).toMatchObject({ finger: "left little", isHome: false });
    expect(byLabel("f")).toMatchObject({ finger: "left index", isHome: true });
    expect(byLabel("j")).toMatchObject({ finger: "right index", isHome: true });
    expect(byLabel("shift")).toMatchObject({ finger: "thumb", role: "shift" });
  });

  it("shows the base layer through transparent keys", () => {
    expect(getZsaKeys(LAYOUT, 1)?.[39].label).toBe("j");
  });

  it("puts the keys of Moonlander in the order of Oryx", () => {
    const codes = new Map([
      [32, "KC_1"],
      [33, "KC_2"],
      [63, "KC_3"],
      [68, "KC_4"],
      [69, "KC_5"],
    ]);
    const keys = Array.from({ length: 72 }, (_, i) => ({
      tap: { code: codes.get(i) ?? "KC_NO" },
    }));
    const layout = { ...LAYOUT, geometry: "moonlander" as const };
    const drawn = getZsaKeys({ ...layout, layers: [{ title: "", keys }] }, 0) ?? [];
    const idOf = (label: string) => drawn.find((key) => key.label === label)?.id;

    /* The big thumb key, the thumb row, and the bottom row of the right half. */
    expect(["1", "2"].map(idOf)).toEqual(["3-5", "0-5"]);
    expect(["3", "4", "5"].map(idOf)).toEqual(["2-10", "3-11", "4-11"]);
  });

  it("knows Enter", () => {
    const enter = getZsaKeys(LAYOUT, 0)?.[24];

    expect(enter).toMatchObject({ label: "enter", chars: ["\n"] });
  });

  it("shows both actions of a key that can be held", () => {
    const key = getZsaKeys(LAYOUT, 0)?.[24];

    expect(key).toMatchObject({ label: "enter", hold: "L1" });
    expect(getZsaKeys(LAYOUT, 0)?.[51].hold).toBeUndefined();
  });

  it("shows macros and own labels, and what is below an empty key", () => {
    const layout = makeLayout(
      [KEY_A, KEY_F, KEY_J],
      [
        [13, { tap: { code: "KC_TRANSPARENT", macro: {} } }],
        [16, { tap: null }],
        [39, { tap: { code: "KC_A" }, customLabel: "Mine" }],
      ],
    );
    const keys = getZsaKeys(layout, 1) ?? [];

    expect([13, 16, 39].map((i) => keys[i].label)).toEqual(["macro", "f", "Mine"]);
    expect(keys[13].chars).toEqual([]);
  });

  it("does not draw keys that don't fit the keyboard", () => {
    expect(getZsaKeys({ ...LAYOUT, geometry: "moonlander" }, 0)).toBeNull();
    expect(getZsaKeys(LAYOUT, 7)).toBeNull();
  });
});

describe("getZsaKeyIdsForChar", () => {
  const idOf = (index: number) => getZsaKeys(LAYOUT, 0)?.[index].id;

  it("finds keys, Shift and keys of other layers", () => {
    expect(getZsaKeyIdsForChar(LAYOUT, 0, "a")).toEqual([idOf(13)]);
    expect(getZsaKeyIdsForChar(LAYOUT, 0, "A")).toEqual([idOf(13), idOf(51)]);
    expect(getZsaKeyIdsForChar(LAYOUT, 0, "{")).toEqual([idOf(13), idOf(24)]);
    expect(getZsaKeyIdsForChar(LAYOUT, 1, "{")).toEqual([idOf(13)]);
    expect(getZsaKeyIdsForChar(LAYOUT, 0, "!")).toEqual([idOf(16), idOf(24)]);
    expect(getZsaKeyIdsForChar(LAYOUT, 0, "?")).toEqual([]);
  });
});

function makeLayout(...layers: [number, TZsaKey][][]): TZsaLayout {
  return {
    title: "Test",
    geometry: "voyager",
    layers: layers.map((entries, i) => {
      const keys: TZsaKey[] = Array.from({ length: 52 }, () => ({}));

      for (const [index, key] of entries) keys[index] = key;

      return { title: `Layer ${i}`, keys };
    }),
  };
}
