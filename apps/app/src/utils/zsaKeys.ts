import type { IKeyboardKey } from "@/utils/keyboards";
import type { TZsaAction, TZsaKey, TZsaLayout } from "@keydown/schemas";

import { getKeysForChar, toShifted } from "@/utils/keyboards";
import { getZsaPlaces } from "@/utils/zsaPlaces";

/** Returns the keys of one layer, or null when they don't fit the keyboard. */
export function getZsaKeys(layout: TZsaLayout, layer: number): IKeyboardKey[] | null {
  const places = getZsaPlaces(layout.geometry);
  const keys = layout.layers[layer]?.keys;

  if (keys?.length !== places.length) return null;

  return places.map((place, i) => {
    const own = keys[i];
    const key = isTransparent(own) ? (layout.layers[0].keys[i] ?? own) : own;
    const chars = getChars(key.tap);

    return {
      ...place,
      label: getLabel(key, chars),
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

  const action = key.tap ?? key.hold;

  if (!action) return "";
  if (chars.length > 0 && chars[0] !== "\n") return chars[0].trim();
  if (isShift(action)) return "shift";
  if (action.layer != null) return `L${action.layer}`;

  return LABELS[action.code.replace(/^KC_/, "")] ?? "";
}

const CHARS: Partial<Record<string, string>> = {
  SPACE: " ",
  SPC: " ",
  ENTER: "\n",
  ENT: "\n",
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
  HOME: "home",
  END: "end",
  PAGE_UP: "pgup",
  PGUP: "pgup",
  PAGE_DOWN: "pgdn",
  PGDN: "pgdn",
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
