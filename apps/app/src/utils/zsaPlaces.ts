import type { IKeyboardKey, TFinger } from "@/utils/keyboards";
import type { TZsaGeometry } from "@keydown/schemas";

import { ZSA_GEOMETRIES } from "@/constants/zsa";
import { getZsaKeyId } from "@/utils/zsaReports";

/** Returns the keys of a ZSA keyboard without what is on them, in the order of Oryx. */
export function getZsaPlaces(
  geometry: TZsaGeometry,
): Omit<IKeyboardKey, "label" | "chars">[] {
  const { positions, home, thumbs } = ZSA_GEOMETRIES[geometry];
  const keyboardWidth = Math.max(...positions.map(([, , x, , width = 1]) => x + width));

  return positions.map(([column, row, x, y, width = 1, height, turn], i) => ({
    id: getZsaKeyId(column, row),
    x,
    y,
    width,
    height,
    turn,
    /* Only the big thumb key of Moonlander is so wide. */
    isPeaked: geometry === "moonlander" && width === 2,
    isHome: home.includes(i),
    finger: thumbs.includes(i) ? "thumb" : getFinger(x, width, keyboardWidth),
  }));
}

/* From the edge of the keyboard to its middle. The little finger has two columns. */
const FINGERS = [
  "little",
  "little",
  "ring",
  "middle",
  "index",
  "index",
  "index",
] as const;

function getFinger(x: number, width: number, keyboardWidth: number): TFinger {
  const isLeft = x + width / 2 < keyboardWidth / 2;
  /* The outer keys of ErgoDox are wider, so the other columns start in the middle. */
  const column = Math.floor(isLeft ? x : keyboardWidth - x - width);

  return `${isLeft ? "left" : "right"} ${FINGERS[column] ?? "index"}`;
}
