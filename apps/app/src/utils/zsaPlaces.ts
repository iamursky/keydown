import type { TZsaPosition } from "@/constants/zsa";
import type { IKeyboardKey, TFinger } from "@/utils/keyboards";
import type { TZsaGeometry } from "@keydown/schemas";

import { ZSA_GEOMETRIES } from "@/constants/zsa";
import { getZsaKeyId } from "@/utils/zsaReports";

/** Returns the keys of a ZSA keyboard without what is on them, in the order of Oryx. */
export function getZsaPlaces(
  geometry: TZsaGeometry,
): Omit<IKeyboardKey, "label" | "chars">[] {
  const positions = ZSA_GEOMETRIES[geometry];
  const rightEdge = Math.max(...positions.map(([, , x]) => x));

  return positions.map((position) => {
    const [column, row, x, y, width, height, turn] = position;

    return {
      id: getZsaKeyId(column, row),
      x,
      y,
      width,
      height,
      turn,
      /* Only the big thumb key of Moonlander is so wide. */
      isPeaked: geometry === "moonlander" && width === 2,
      isHome: isHomeKey(position, rightEdge),
      finger: getFinger(position, rightEdge),
    };
  });
}

/* Rows 0 to 5 of the matrix are the left half, 6 to 11 the right one. The last
 * row of each half is under the thumb. */
const THUMB_ROWS = [5, 11];
const HOME_ROWS = [2, 8];
const RIGHT_HALF_ROW = 6;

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
const HOME_COLUMN = 4;

function getEdgeDistance([, row, x]: TZsaPosition, rightEdge: number): number {
  return row < RIGHT_HALF_ROW ? x : rightEdge - x;
}

function getFinger(position: TZsaPosition, rightEdge: number): TFinger {
  const [, row] = position;

  if (THUMB_ROWS.includes(row)) return "thumb";

  const hand = row < RIGHT_HALF_ROW ? "left" : "right";

  return `${hand} ${FINGERS[getEdgeDistance(position, rightEdge)] ?? "index"}`;
}

function isHomeKey(position: TZsaPosition, rightEdge: number): boolean {
  return (
    HOME_ROWS.includes(position[1]) &&
    getEdgeDistance(position, rightEdge) === HOME_COLUMN
  );
}
