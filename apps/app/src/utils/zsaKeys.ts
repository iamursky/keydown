import type { TZsaPosition } from "@/constants/zsa";
import type { IKeyboardKey, TFinger } from "@/utils/keyboards";
import type { TZsaAction, TZsaKey, TZsaLayout } from "@keydown/schemas";

import { ZSA_GEOMETRIES } from "@/constants/zsa";
import { getKeysForChar, toShifted } from "@/utils/keyboards";
import { getZsaKeyId } from "@/utils/zsaReports";

/** Returns the keys of one layer, or null when they don't fit the keyboard. */
export function getZsaKeys(layout: TZsaLayout, layer: number): IKeyboardKey[] | null {
  const positions = ZSA_GEOMETRIES[layout.geometry];
  const keys = layout.layers[layer]?.keys;

  if (keys?.length !== positions.length) return null;

  const rightEdge = Math.max(...positions.map(([, , x]) => x));

  return positions.map((position, i) => {
    const [column, row, x, y, width, height] = position;
    const own = keys[i];
    const key = isTransparent(own) ? (layout.layers[0].keys[i] ?? own) : own;
    const chars = getChars(key.tap);

    return {
      id: getZsaKeyId(column, row),
      x,
      y,
      width,
      height,
      label: getLabel(key, chars),
      chars,
      role: isShift(key.tap) || isShift(key.hold) ? "shift" : undefined,
      isHome: isHomeKey(position, rightEdge),
      finger: getFinger(position, rightEdge),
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

//#region Position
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
//#endregion

//#region Key codes
function isTransparent({ tap, hold }: TZsaKey): boolean {
  return !hold && (tap?.code === "KC_TRANSPARENT" || tap?.code === "KC_TRNS");
}

function isShift(action: TZsaAction | null | undefined): boolean {
  return !!action && /^(KC_)?[LR](EFT_|IGHT_)?(SHIFT|SFT)(_T)?$/.test(action.code);
}

/** Returns what the key types without and with Shift. */
function getChars(action: TZsaAction | null | undefined): string[] {
  if (!action) return [];

  const modifiers = Object.entries(action.modifiers ?? {})
    .filter(([, isOn]) => isOn)
    .map(([name]) => name);

  if (modifiers.some((name) => !name.endsWith("Shift"))) return [];

  const code = action.code.replace(/^KC_(KP_)?/, "");
  const char = /^[A-Z0-9]$/.test(code) ? code.toLowerCase() : CHARS[code];

  if (!char) return [];
  if (modifiers.length > 0) return [toShifted(char)];

  /* The keypad and the space bar ignore Shift. */
  const hasShifted = !action.code.startsWith("KC_KP_") && toShifted(char) !== char;

  return hasShifted ? [char, toShifted(char)] : [char];
}

function getLabel(key: TZsaKey, chars: string[]): string {
  if (key.customLabel) return key.customLabel;
  if (chars.length > 0) return chars[0].trim();

  const action = key.tap ?? key.hold;

  if (!action) return "";
  if (isShift(action)) return "shift";
  if (action.layer != null) return `L${action.layer}`;

  return LABELS[action.code.replace(/^KC_/, "")] ?? "";
}

const CHARS: Partial<Record<string, string>> = {
  SPACE: " ",
  SPC: " ",
  MINUS: "-",
  MINS: "-",
  EQUAL: "=",
  EQL: "=",
  LBRC: "[",
  LEFT_BRACKET: "[",
  RBRC: "]",
  RIGHT_BRACKET: "]",
  BSLS: "\\",
  BACKSLASH: "\\",
  SCLN: ";",
  SEMICOLON: ";",
  QUOTE: "'",
  QUOT: "'",
  GRAVE: "`",
  GRV: "`",
  COMMA: ",",
  COMM: ",",
  DOT: ".",
  SLASH: "/",
  SLSH: "/",
  TILD: "~",
  EXLM: "!",
  AT: "@",
  HASH: "#",
  DLR: "$",
  PERC: "%",
  CIRC: "^",
  AMPR: "&",
  ASTR: "*",
  LPRN: "(",
  RPRN: ")",
  UNDS: "_",
  PLUS: "+",
  LCBR: "{",
  RCBR: "}",
  PIPE: "|",
  COLN: ":",
  DQUO: '"',
  DQT: '"',
  LABK: "<",
  LT: "<",
  RABK: ">",
  GT: ">",
  QUES: "?",
  /* The keypad */
  ASTERISK: "*",
};

const LABELS: Partial<Record<string, string>> = {
  ENTER: "enter",
  ENT: "enter",
  BSPC: "back",
  BACKSPACE: "back",
  DELETE: "del",
  DEL: "del",
  TAB: "tab",
  ESCAPE: "esc",
  ESC: "esc",
  LEFT: "←",
  RIGHT: "→",
  UP: "↑",
  DOWN: "↓",
  LEFT_CTRL: "ctrl",
  RIGHT_CTRL: "ctrl",
  LEFT_ALT: "alt",
  RIGHT_ALT: "alt",
  LEFT_GUI: "cmd",
  RIGHT_GUI: "cmd",
};
//#endregion
