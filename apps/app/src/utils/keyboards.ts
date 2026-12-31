import type { TKeyboardLayout, TKeyboardShape } from "@keydown/schemas";

import { getZsaPlaces } from "@/utils/zsaPlaces";

export interface IKeyboardKey {
  id: string;
  /** In key widths, from the top left corner. */
  x: number;
  y: number;
  width?: number;
  height?: number;
  /** In degrees, clockwise around the center of the key. */
  turn?: number;
  /** The top edge goes up to a point, like on the big thumb key of Moonlander. */
  isPeaked?: boolean;
  label: string;
  /** What the key does while it is held, if that is something else. */
  hold?: string;
  /** What the key types without and with Shift. */
  chars: string[];
  role?: "shift" | "space" | "enter";
  /** The finger rests on this key. */
  isHome?: boolean;
  finger?: TFinger;
  /** The layer that the key switches to. */
  layer?: number;
}

export type TFinger =
  | "left little"
  | "left ring"
  | "left middle"
  | "left index"
  | "thumb"
  | "right index"
  | "right middle"
  | "right ring"
  | "right little";

export const SHAPE_NAMES: Record<TKeyboardShape, string> = {
  standard: "Standard",
  split: "Split",
  moonlander: "Moonlander",
  voyager: "Voyager",
  "ergodox-ez": "ErgoDox EZ",
  "planck-ez": "Planck EZ",
};

/** The rows of an ANSI keyboard, top to bottom, as each layout fills them. */
export const LAYOUT_ROWS: Record<TKeyboardLayout, string[]> = {
  qwerty: ["`1234567890-=", "qwertyuiop[]\\", "asdfghjkl;'", "zxcvbnm,./"],
  colemak: ["`1234567890-=", "qwfpgjluy;[]\\", "arstdhneio'", "zxcvbkm,./"],
  "colemak-dh": ["`1234567890-=", "qwfpbjluy;[]\\", "arstgmneio'", "zxcdvkh,./"],
  dvorak: ["`1234567890[]", "',.pyfgcrl/=\\", "aoeuidhtns-", ";qjkxbmwvz"],
  workman: ["`1234567890-=", "qdrwbjfup;[]\\", "ashtgyneoi'", "zxmcvkl,./"],
};

export const LAYOUT_NAMES: Record<TKeyboardLayout, string> = {
  qwerty: "QWERTY",
  colemak: "Colemak",
  "colemak-dh": "Colemak-DH",
  dvorak: "Dvorak",
  workman: "Workman",
};

export function getKeyboardKeys(
  layout: TKeyboardLayout,
  shape: TKeyboardShape,
): IKeyboardKey[] {
  if (shape !== "standard" && shape !== "split") return getZsaShapeKeys(layout, shape);

  const place = shape === "split" ? placeSplit : placeStandard;

  const keys = LAYOUT_ROWS[layout].flatMap((rowChars, row) =>
    Array.from(rowChars, (char, column) => ({
      id: `${row}-${column}`,
      ...place(row, column),
      label: char,
      chars: [char, toShifted(char)],
      isHome: row === 2 && (column === 3 || column === 6),
      finger: getFinger(row, column),
    })),
  );

  return [...keys, ...(shape === "split" ? SPLIT_EXTRA_KEYS : STANDARD_EXTRA_KEYS)];
}

/** Returns the keys to press for the character: with Shift, the opposite one. */
export function getKeysForChar(keys: IKeyboardKey[], char: string): IKeyboardKey[] {
  /* A key that types it without Shift is better: some keyboards have both. */
  const key =
    keys.find(({ chars }) => chars[0] === char) ??
    keys.find(({ chars }) => chars.includes(char));

  if (!key) return [];
  if (key.chars[0] === char) return [key];

  const shiftSide = key.finger?.startsWith("left") ? "right little" : "left little";
  const shifts = keys.filter(({ role }) => role === "shift");
  const shift = shifts.find(({ finger }) => finger === shiftSide) ?? shifts[0];

  return shift ? [key, shift] : [key];
}

const SHIFTED = new Map(
  Array.from("`1234567890-=[]\\;',./", (char, i) => [char, '~!@#$%^&*()_+{}|:"<>?'[i]]),
);

export function toShifted(char: string): string {
  return SHIFTED.get(char) ?? char.toUpperCase();
}

//#region Fingers
const FINGERS: TFinger[] = [
  "left little",
  "left ring",
  "left middle",
  "left index",
  "left index",
  "right index",
  "right index",
  "right middle",
  "right ring",
  "right little",
];

function getFinger(row: number, column: number): TFinger {
  /* The number row has one more key on the left, the backquote. */
  const index = row === 0 ? column - 1 : column;

  return FINGERS[Math.min(Math.max(index, 0), FINGERS.length - 1)];
}
//#endregion

//#region Standard shape
interface IPosition {
  x: number;
  y: number;
}

const ROW_OFFSETS = [0, 1.5, 1.75, 2.25];

function placeStandard(row: number, column: number): IPosition {
  return { x: ROW_OFFSETS[row] + column, y: row };
}

const STANDARD_EXTRA_KEYS: IKeyboardKey[] = [
  {
    id: "shift-left",
    x: 0,
    y: 3,
    width: 2.25,
    label: "shift",
    chars: [],
    role: "shift",
    finger: "left little",
  },
  {
    id: "shift-right",
    x: 12.25,
    y: 3,
    width: 2.25,
    label: "shift",
    chars: [],
    role: "shift",
    finger: "right little",
  },
  {
    id: "space",
    x: 3.75,
    y: 4,
    width: 6.25,
    label: "",
    chars: [" "],
    role: "space",
    finger: "thumb",
  },
  {
    id: "enter",
    x: 12.75,
    y: 2,
    width: 1.75,
    label: "enter",
    chars: ["\n"],
    role: "enter",
    finger: "right little",
  },
  { id: "backspace", x: 13, y: 0, width: 1.5, label: "back", chars: [] },
  { id: "tab", x: 0, y: 1, width: 1.5, label: "tab", chars: [] },
  { id: "caps", x: 0, y: 2, width: 1.75, label: "caps", chars: [] },
  { id: "ctrl-left", x: 0, y: 4, width: 1.25, label: "ctrl", chars: [] },
  { id: "cmd-left", x: 1.25, y: 4, width: 1.25, label: "cmd", chars: [] },
  { id: "alt-left", x: 2.5, y: 4, width: 1.25, label: "alt", chars: [] },
  { id: "alt-right", x: 10, y: 4, width: 1.5, label: "alt", chars: [] },
  { id: "cmd-right", x: 11.5, y: 4, width: 1.5, label: "cmd", chars: [] },
  { id: "ctrl-right", x: 13, y: 4, width: 1.5, label: "ctrl", chars: [] },
];
//#endregion

//#region Split shape
/* The columns follow the length of the fingers. The left half goes from the
 * little finger to the index one, the right half mirrors it. */
const COLUMN_OFFSETS = [0.4, 0.4, 0.15, 0, 0.15, 0.3];
const RIGHT_HALF_X = 8;

/* Keys that have no place in the 5 main columns of a half. */
const SPLIT_EDGE_KEYS: Record<string, IPosition> = {
  "0-0": { x: 1, y: 4 },
  "0-11": { x: 13, y: 0 },
  "0-12": { x: 0, y: 0 },
  "1-10": { x: 11, y: 4 },
  "1-11": { x: 12, y: 4 },
  "1-12": { x: 13, y: 1 },
  "2-10": { x: 13, y: 2 },
};

function placeSplit(row: number, column: number): IPosition {
  const edge = SPLIT_EDGE_KEYS[`${row}-${column}`];

  if (edge) return { x: edge.x, y: edge.y + getColumnOffset(edge.x) };

  const index = row === 0 ? column - 1 : column;
  const x = index < 5 ? index + 1 : RIGHT_HALF_X + index - 5;

  return { x, y: row + getColumnOffset(x) };
}

function getColumnOffset(x: number): number {
  return COLUMN_OFFSETS[x < RIGHT_HALF_X ? x : RIGHT_HALF_X + 5 - x];
}

const SPLIT_EXTRA_KEYS: IKeyboardKey[] = [
  {
    id: "shift-left",
    x: 0,
    y: 3.4,
    label: "shift",
    chars: [],
    role: "shift",
    finger: "left little",
  },
  {
    id: "shift-right",
    x: 13,
    y: 3.4,
    label: "shift",
    chars: [],
    role: "shift",
    finger: "right little",
  },
  {
    id: "space",
    x: 5,
    y: 4.3,
    label: "",
    chars: [" "],
    role: "space",
    finger: "thumb",
  },
  {
    id: "enter",
    x: 8,
    y: 4.3,
    label: "enter",
    chars: ["\n"],
    role: "enter",
    finger: "thumb",
  },
  { id: "tab", x: 0, y: 1.4, label: "tab", chars: [] },
  { id: "escape", x: 0, y: 2.4, label: "esc", chars: [] },
  { id: "ctrl-left", x: 0, y: 4.4, label: "ctrl", chars: [] },
  { id: "alt-left", x: 2, y: 4.15, label: "alt", chars: [] },
  { id: "cmd-left", x: 3, y: 4, label: "cmd", chars: [] },
  { id: "backspace", x: 4, y: 4.15, label: "back", chars: [] },
  { id: "delete", x: 9, y: 4.15, label: "del", chars: [] },
  { id: "cmd-right", x: 10, y: 4, label: "cmd", chars: [] },
  { id: "ctrl-right", x: 13, y: 4.4, label: "ctrl", chars: [] },
];
//#endregion

//#region ZSA shapes
type TZsaShape = Exclude<TKeyboardShape, "standard" | "split">;

/* The layouts that ZSA ships, in the order of Oryx. A character is its place on
 * QWERTY, a word is the name of a key, "" is a key with nothing to show. */
const MOONLANDER_LEGENDS = [
  ...["=", "1", "2", "3", "4", "5", "←"],
  ...["del", "q", "w", "e", "r", "t", ""],
  ...["back", "a", "s", "d", "f", "g", ""],
  ...["shift", "z", "x", "c", "v", "b"],
  ...["`", "", "", "←", "→"],
  ...["alt", " ", "back", "cmd"],

  ...["→", "6", "7", "8", "9", "0", "-"],
  ...["", "y", "u", "i", "o", "p", "\\"],
  ...["", "h", "j", "k", "l", ";", "'"],
  ...["n", "m", ",", ".", "/", "shift"],
  ...["↑", "↓", "[", "]", ""],
  ...["esc", "alt", "tab", "enter"],
];

const VOYAGER_LEGENDS = [
  ...["=", "1", "2", "3", "4", "5"],
  ...["", "q", "w", "e", "r", "t"],
  ...["shift", "a", "s", "d", "f", "g"],
  ...["cmd", "z", "x", "c", "v", "b"],
  ...["enter", "tab"],

  ...["6", "7", "8", "9", "0", "-"],
  ...["y", "u", "i", "o", "p", "\\"],
  ...["h", "j", "k", "l", ";", "'"],
  ...["n", "m", ",", ".", "/", "ctrl"],
  ...["back", " "],
];

const ERGODOX_LEGENDS = [
  ...["=", "1", "2", "3", "4", "5", "←"],
  ...["del", "q", "w", "e", "r", "t", ""],
  ...["back", "a", "s", "d", "f", "g"],
  ...["shift", "z", "x", "c", "v", "b", ""],
  ...["`", "", "", "←", "→"],
  ...["alt", "cmd", "home", " ", "back", "end"],

  ...["→", "6", "7", "8", "9", "0", "-"],
  ...["", "y", "u", "i", "o", "p", "\\"],
  ...["h", "j", "k", "l", ";", "'"],
  ...["", "n", "m", ",", ".", "/", "shift"],
  ...["↑", "↓", "[", "]", ""],
  ...["alt", "esc", "pgup", "pgdn", "tab", "enter"],
];

/* The numbers and most symbols are on other layers. */
const PLANCK_LEGENDS = [
  ...["tab", "q", "w", "e", "r", "t", "y", "u", "i", "o", "p", "back"],
  ...["esc", "a", "s", "d", "f", "g", "h", "j", "k", "l", ";", "'"],
  ...["shift", "z", "x", "c", "v", "b", "n", "m", ",", ".", "/", "enter"],
  ...["", "ctrl", "alt", "cmd", "", " ", "", "←", "↓", "↑", "→"],
];

const ZSA_LEGENDS: Record<TZsaShape, string[]> = {
  moonlander: MOONLANDER_LEGENDS,
  voyager: VOYAGER_LEGENDS,
  "ergodox-ez": ERGODOX_LEGENDS,
  "planck-ez": PLANCK_LEGENDS,
};

function getZsaShapeKeys(layout: TKeyboardLayout, shape: TZsaShape): IKeyboardKey[] {
  return getZsaPlaces(shape).map((place, i) => ({
    ...place,
    ...getLegend(ZSA_LEGENDS[shape][i], layout),
  }));
}

function getLegend(
  legend: string,
  layout: TKeyboardLayout,
): Pick<IKeyboardKey, "label" | "chars" | "role"> {
  if (legend === " ") return { label: "", chars: [" "], role: "space" };
  if (legend === "enter") return { label: legend, chars: ["\n"], role: "enter" };
  if (legend === "shift") return { label: legend, chars: [], role: "shift" };

  const row = LAYOUT_ROWS.qwerty.findIndex((chars) => legend && chars.includes(legend));

  if (row === -1) return { label: legend, chars: [] };

  const char = LAYOUT_ROWS[layout][row][LAYOUT_ROWS.qwerty[row].indexOf(legend)];

  return { label: char, chars: [char, toShifted(char)] };
}
//#endregion
