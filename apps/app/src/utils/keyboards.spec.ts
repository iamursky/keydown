import type { TKeyboardLayout, TKeyboardShape } from "@keydown/schemas";

import { describe, expect, it } from "vitest";

import { getKeyboardKeys, getKeysForChar, LAYOUT_ROWS } from "./keyboards";

const LAYOUTS = Object.keys(LAYOUT_ROWS) as TKeyboardLayout[];
const SHAPES: TKeyboardShape[] = ["standard", "split"];
const PRINTABLE = Array.from({ length: 95 }, (_, i) => String.fromCharCode(32 + i));

describe("getKeyboardKeys", () => {
  it("types every printable character in every layout", () => {
    for (const layout of LAYOUTS) {
      const keys = getKeyboardKeys(layout, "standard");

      expect(PRINTABLE.filter((char) => getKeysForChar(keys, char).length === 0)).toEqual(
        [],
      );
    }
  });

  it("never puts two keys in one place", () => {
    for (const shape of SHAPES) {
      const keys = getKeyboardKeys("qwerty", shape);

      for (const a of keys) {
        const overlapping = keys.filter(
          (b) =>
            a.x < b.x + (b.width ?? 1) &&
            b.x < a.x + (a.width ?? 1) &&
            a.y < b.y + 1 &&
            b.y < a.y + 1,
        );

        expect(overlapping.map(({ id }) => id)).toEqual([a.id]);
      }
    }
  });

  it("leaves no gaps inside the columns of the split shape", () => {
    const columns = Map.groupBy(getKeyboardKeys("qwerty", "split"), ({ x }) => x);

    for (const keys of columns.values()) {
      const tops = keys.map(({ y }) => y).sort((a, b) => a - b);

      tops.forEach((top, i) => expect(top).toBeCloseTo(tops[0] + i));
    }
  });
});

describe("getKeysForChar", () => {
  it("adds the Shift of the other hand", () => {
    const ids = (char: string) =>
      getKeysForChar(getKeyboardKeys("qwerty", "split"), char).map(({ id }) => id);

    expect(ids("a")).toEqual(["2-0"]);
    expect(ids("A")).toEqual(["2-0", "shift-right"]);
    expect(ids("?")).toEqual(["3-9", "shift-left"]);
  });
});
