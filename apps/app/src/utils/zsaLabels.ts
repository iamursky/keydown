import type { TZsaAction } from "@keydown/schemas";

import { ZSA_LANGUAGE_CHARS } from "@/constants/zsaLanguageKeys";
import { toShifted } from "@/utils/keyboards";

export function isShift(action: TZsaAction | null | undefined): boolean {
  if (!action) return false;
  if (action.code === "OSM") return /^MOD_[LR]SFT$/.test(action.modifier ?? "");

  return /^(KC_)?[LR](EFT_|IGHT_)?(SHIFT|SFT)(_T)?$/.test(action.code);
}

/** Returns what the action types without and with Shift. */
export function getZsaChars(action: TZsaAction | null | undefined): string[] {
  if (!action || action.macro) return [];

  const modifiers = getModifiers(action);

  if (modifiers.some((name) => !name.endsWith("Shift"))) return [];

  const char = getChar(action.code);

  if (!char) return [];
  if (modifiers.length > 0) return [toShifted(char)];

  const isLetter = char.toUpperCase() !== char;

  /* The keypad and the space bar ignore Shift. Other languages have their own
   * characters there. */
  const hasShifted = /^KC_(?!KP_)/.test(action.code) || isLetter;

  return hasShifted && toShifted(char) !== char ? [char, toShifted(char)] : [char];
}

/** Returns a short name for any action. Only a key that does nothing has none. */
export function getZsaLabel(action: TZsaAction | null | undefined): string {
  if (!action) return "";
  if (action.macro) return "macro";
  if (action.layer != null) return `L${action.layer}`;
  if (action.modifier) return MODIFIERS[action.modifier] ?? "mod";

  const [char] = getZsaChars(action);

  if (char && char !== "\n") return char.trim();

  const modifiers = getModifiers(action).map((name) => name.replace(/^(left|right)/, ""));
  /* In the order of macOS. */
  const symbols = MODIFIER_SYMBOLS.filter(([name]) => modifiers.includes(name));
  const name = getName(action.code);

  return (
    symbols.map(([, symbol]) => symbol).join("") +
    (symbols.length > 0 ? name.toUpperCase() : name)
  );
}

function getModifiers({ modifiers }: TZsaAction): string[] {
  return Object.entries(modifiers ?? {})
    .filter(([, isOn]) => isOn)
    .map(([name]) => name);
}

function getChar(code: string): string | undefined {
  const known = ZSA_LANGUAGE_CHARS.get(code);

  if (known) return known;

  const name = code.replace(CHAR_PREFIX, "").replace(/_MAC$/, "");

  /* Everything else with a prefix is a command. */
  if (!CHAR_PREFIX.test(code)) return undefined;

  return /^[A-Z0-9]$/.test(name) ? name.toLowerCase() : CHARS[name];
}

function getName(code: string): string {
  const name = NAMES[code] ?? NAMES[code.replace(NAME_PREFIX, "")] ?? MODIFIERS[code];

  if (name !== undefined) return name;
  if (/^KC_F\d+$/.test(code)) return code.slice(3);

  /* A code that we don't know is better than an empty key. */
  return (
    getChar(code)?.trim() ??
    code.replace(NAME_PREFIX, "").replaceAll("_", " ").toLowerCase()
  );
}

/* KC_ is a plain key, the others are languages, such as DE_ or PT_OSX_. */
const LANGUAGE =
  "BE|BP|BR|CH|CSA|CZ|DE|DK|EE|ES_LA|ES|FRCA|FRCH|FR|HR|HU|IS|IT|JP|KK|KR|LT|NO|NRW|PL|PT_OSX|PT|RO|RU|SE|SI|SK|ST|TR|UA|UK|US";
const CHAR_PREFIX = new RegExp(`^(KC_(KP_)?|(${LANGUAGE})_)`);
const NAME_PREFIX = new RegExp(
  `^(KC_MAC|KC_PC|KC|QK|STN|MAC|ZSA|NAVIGATOR|ORYX|NV|${LANGUAGE})_`,
);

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
  LBRACKET: "[",
  RBRC: "]",
  RIGHT_BRACKET: "]",
  RBRACKET: "]",
  BSLS: "\\",
  BACKSLASH: "\\",
  BSLASH: "\\",
  SCLN: ";",
  SEMICOLON: ";",
  SCOLON: ";",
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

const MODIFIER_SYMBOLS = [
  ["Ctrl", "⌃"],
  ["Alt", "⌥"],
  ["Shift", "⇧"],
  ["Gui", "⌘"],
] as const;

const MODIFIERS: Partial<Record<string, string>> = {
  MOD_LSFT: "shift",
  MOD_RSFT: "shift",
  MOD_LCTL: "ctrl",
  MOD_RCTL: "ctrl",
  MOD_LALT: "alt",
  MOD_RALT: "alt",
  MOD_LGUI: "cmd",
  MOD_RGUI: "cmd",
  MOD_HYPR: "hyper",
  MOD_MEH: "meh",
};

/* Oryx has old and new names for the same key. */
const NAMES: Partial<Record<string, string>> = {
  NO: "",
  TRANSPARENT: "",
  TRNS: "",

  ENTER: "enter",
  ENT: "enter",
  KP_ENTER: "enter",
  BSPC: "back",
  BSPACE: "back",
  BACKSPACE: "back",
  DELETE: "del",
  DEL: "del",
  INSERT: "ins",
  INS: "ins",
  TAB: "tab",
  ESCAPE: "esc",
  ESC: "esc",
  CAPS: "caps",
  CAPSLOCK: "caps",
  CAPS_LOCK: "caps",
  CW_TOGG: "caps word",
  CAPS_WORD: "caps word",
  HOME: "home",
  END: "end",
  PAGE_UP: "pgup",
  PGUP: "pgup",
  PAGE_DOWN: "pgdn",
  PGDOWN: "pgdn",
  PGDN: "pgdn",
  LEFT: "←",
  RIGHT: "→",
  UP: "↑",
  DOWN: "↓",
  APPLICATION: "menu",
  APP: "menu",
  PSCREEN: "print",
  PSCR: "print",
  PRINT_SCREEN: "print",
  SCROLLLOCK: "scroll lock",
  SCRL: "scroll lock",
  NUMLOCK: "num lock",
  NUM: "num lock",
  PAUSE: "pause",

  LEFT_SHIFT: "shift",
  RIGHT_SHIFT: "shift",
  LSHIFT: "shift",
  RSHIFT: "shift",
  LEFT_CTRL: "ctrl",
  RIGHT_CTRL: "ctrl",
  LCTRL: "ctrl",
  RCTRL: "ctrl",
  LEFT_ALT: "alt",
  RIGHT_ALT: "alt",
  LALT: "alt",
  RALT: "alt",
  LEFT_GUI: "cmd",
  RIGHT_GUI: "cmd",
  LGUI: "cmd",
  RGUI: "cmd",
  ALL_T: "hyper",
  MEH_T: "meh",
  SC_LSPO: "⇧ (",
  SC_RSPC: "⇧ )",
  LSPO: "⇧ (",
  RSPC: "⇧ )",
  LCPO: "⌃ (",
  RCPC: "⌃ )",
  LAPO: "⌥ (",
  RAPC: "⌥ )",
  LLCK: "layer lock",

  AUDIO_MUTE: "mute",
  AUDIO_VOL_DOWN: "vol -",
  AUDIO_VOL_UP: "vol +",
  MEDIA_PLAY_PAUSE: "play",
  MEDIA_NEXT_TRACK: "next",
  MEDIA_PREV_TRACK: "prev",
  MEDIA_STOP: "stop",
  MEDIA_REWIND: "rewind",
  MEDIA_FAST_FORWARD: "fast fwd",
  MEDIA_EJECT: "eject",
  CALCULATOR: "calc",
  MY_COMPUTER: "files",
  WWW_BACK: "web back",
  WWW_FORWARD: "web fwd",
  WWW_HOME: "web home",
  WWW_REFRESH: "reload",
  WWW_SEARCH: "web find",
  WWW_FAVORITES: "favs",
  COPY: "copy",
  CUT: "cut",
  PASTE: "paste",
  UNDO: "undo",

  BRIGHTNESS_DOWN: "bright -",
  BRIGHTNESS_UP: "bright +",
  SYSTEM_POWER: "power",
  POWER: "power",
  PWR: "power",
  SYSTEM_SLEEP: "sleep",
  SYSTEM_WAKE: "wake",
  MISSION_CONTROL: "mission",
  SPOTLIGHT: "spot light",
  SIRI: "dictate",

  MS_UP: "mouse ↑",
  MS_DOWN: "mouse ↓",
  MS_LEFT: "mouse ←",
  MS_RIGHT: "mouse →",
  MS_BTN1: "click",
  MS_BTN2: "right click",
  MS_BTN3: "mid click",
  MS_BTN4: "mouse 4",
  MS_BTN5: "mouse 5",
  MS_BTN6: "mouse 6",
  MS_BTN7: "mouse 7",
  MS_BTN8: "mouse 8",
  MS_DBL_CLICK: "dbl click",
  MS_WH_UP: "wheel ↑",
  MS_WH_DOWN: "wheel ↓",
  MS_WH_LEFT: "wheel ←",
  MS_WH_RIGHT: "wheel →",
  MS_ACCEL0: "mouse slow",
  MS_ACCEL1: "mouse mid",
  MS_ACCEL2: "mouse fast",
  MS_JIGGLER_TOGGLE: "mouse jiggle",
  DEC_CPI: "cpi -",
  INC_CPI: "cpi +",

  RGB: "color",
  RGB_TOG: "light",
  RGB_MOD: "light mode",
  RGB_MODE_FORWARD: "light mode",
  RGB_SLD: "light still",
  RGB_VAD: "light -",
  RGB_VAI: "light +",
  RGB_HUD: "hue -",
  RGB_HUI: "hue +",
  RGB_SAD: "sat -",
  RGB_SAI: "sat +",
  RGB_SPD: "speed -",
  RGB_SPI: "speed +",
  TOGGLE_LAYER_COLOR: "layer color",
  LED_LEVEL: "leds",
  MOON_LED_LEVEL: "leds",

  REPEAT_KEY: "repeat",
  ALT_REPEAT_KEY: "alt repeat",
  DM_PLY1: "play macro 1",
  DM_PLY2: "play macro 2",
  DM_REC1: "rec macro 1",
  DM_REC2: "rec macro 2",
  DM_RSTP: "rec stop",
  DYN_MACRO_PLAY1: "play macro 1",
  DYN_MACRO_PLAY2: "play macro 2",
  DYN_REC_START1: "rec macro 1",
  DYN_REC_START2: "rec macro 2",
  DYN_REC_STOP: "rec stop",
  BOOT: "reset",
  RESET: "reset",
  EE_CLR: "clear",
  EEP_RST: "clear",
  MAGIC_TOGGLE_NKRO: "nkro",
  DYNAMIC_TAPPING_TERM_DOWN: "term -",
  DYNAMIC_TAPPING_TERM_UP: "term +",
  DYNAMIC_TAPPING_TERM_PRINT: "term print",
  DT_DOWN: "term -",
  DT_UP: "term +",
  DT_PRNT: "term print",
  AUTO_SHIFT_LAYERS_OFF: "auto shift off",
  AUTO_SHIFT_LAYERS_ON: "auto shift on",
  AUTO_SHIFT_LAYERS_TOGGLE: "auto shift",
  ASTG: "auto shift",
  ASON: "auto shift on",
  ASOFF: "auto shift off",
  ASRP: "shift time",
  ASDN: "shift time -",
  ASUP: "shift time +",
  AU_ON: "sound on",
  AU_OFF: "sound off",
  AU_TOG: "sound",
  MU_ON: "music on",
  MU_OFF: "music off",
  MU_TOG: "music",
  MU_MOD: "music mode",
  AU_TOGG: "sound",
  MU_TOGG: "music",
  MU_NEXT: "music next",
  AS_TOGG: "auto shift",
  AS_ON: "auto shift on",
  AS_OFF: "auto shift off",
  AS_RPT: "shift time",
  AS_DOWN: "shift time -",
  AS_UP: "shift time +",
  CMB_ON: "combo on",
  CMB_OFF: "combo off",
  CMB_TOG: "combo",
  SL_TOGG: "smart layer",
  SL_TRIGG: "smart layer",
  VSCR: "scroll lock",
  HAEN: "한/영",
  HANJ: "한자",
  KANA: "カナ",
  MKANA: "かな",
  ZHTG: "半/全",
  HENK: "変換",
  MHEN: "無変換",
  MEISU: "英数",
  APPL: "apple",
  NONUS_HASH: "#",
  NONUS_BSLASH: "\\",
  NUBS: "\\",
  NUHS: "#",
};
