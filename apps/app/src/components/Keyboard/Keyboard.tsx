import type { IKeyboardKey } from "@/utils/keyboards";
import type { Icon } from "@tabler/icons-react";
import type { CSSProperties, FC, ReactNode } from "react";

import { clsx } from "clsx";
import {
  IconArrowBarToRight,
  IconArrowBigUp,
  IconArrowBigUpLine,
  IconBackspace,
  IconChevronUp,
  IconCommand,
  IconCornerDownLeft,
  IconOption,
  IconSpace,
} from "@tabler/icons-react";

interface IKeyboardProps {
  keys: IKeyboardKey[];
  /** The keys to press now. */
  activeKeyIds?: string[];
  /** The keys that are down, when the keyboard can tell. */
  pressedKeyIds?: string[];
  /** Letters that are not open yet. */
  lockedLetters?: ReadonlySet<string>;
  /** Mistakes by letter: the more, the redder the key. */
  mistakes?: Partial<Record<string, number>>;
  className?: string;
  /** A CSS length. The keyboard gets narrower to keep to it. */
  maxHeight?: string;
  /** What goes under the keys, as wide as they are. */
  children?: ReactNode;
}

/** A drawing of a keyboard. The keys can be anywhere, so it fits split ones too. */
export const Keyboard: FC<IKeyboardProps> = ({
  keys,
  activeKeyIds = [],
  pressedKeyIds = [],
  lockedLetters,
  mistakes,
  className = "max-w-2xl",
  maxHeight,
  children,
}) => {
  const columns = Math.max(...keys.map((key) => getFarCorner(key).x));
  const rows = Math.max(...keys.map((key) => getFarCorner(key).y));

  const maxMistakes = Math.max(1, ...Object.values(mistakes ?? {}).map((n) => n ?? 0));

  return (
    <div className={clsx("flex w-full justify-center select-none", className)}>
      <div
        className="w-full"
        style={{ maxWidth: maxHeight && `calc(${maxHeight} * ${columns / rows})` }}
      >
        <div
          aria-hidden="true"
          className="@container relative w-full"
          style={{ aspectRatio: `${columns} / ${rows}` }}
        >
          {keys.map((key) => {
            const letter = key.chars[0];
            const count = mistakes?.[letter] ?? 0;
            const isActive = activeKeyIds.includes(key.id);

            return (
              <div
                key={key.id}
                data-key={key.id}
                title={mistakes && letter ? `${key.label}: ${count}` : undefined}
                className={clsx("keycap", {
                  "keycap-primary": isActive,
                  "keycap-locked": !isActive && lockedLetters?.has(letter),
                  "keycap-mod": !isActive && isModifier(key),
                  "keycap-pressed": pressedKeyIds.includes(key.id),
                })}
                style={{
                  ...getUnitStyle(columns),
                  ...(count > 0 && getMistakeStyle(count / maxMistakes)),
                  position: "absolute",
                  left: toUnits(key.x + KEY_GAP),
                  top: toUnits(key.y + KEY_GAP),
                  width: toUnits((key.width ?? 1) - 2 * KEY_GAP),
                  height: toUnits((key.height ?? 1) - 2 * KEY_GAP),
                  transform: key.turn ? `rotate(${key.turn}deg)` : undefined,
                  clipPath: key.isPeaked ? PEAKED_OUTLINE : undefined,
                }}
              >
                <KeyLegend {...key} />
                {key.isHome && <HomeMark />}
              </div>
            );
          })}
        </div>
        {children}
      </div>
    </div>
  );
};

const KeyLegend: FC<IKeyboardKey> = ({ label, chars }) => {
  const [char, shifted] = chars;

  const KeyIcon = char === " " && !label ? IconSpace : KEY_ICONS[label];

  if (KeyIcon) {
    return (
      <KeyIcon
        /* Delete is Backspace that looks the other way. */
        className={clsx({ "-scale-x-100": label === "del" })}
        style={{ width: toUnits(0.4), height: toUnits(0.4) }}
      />
    );
  }

  /* Like on a real keycap: the character with Shift is above the other one. */
  if (label === char && shifted && !isLetter(char)) {
    return (
      <span
        className="flex flex-col items-center"
        style={{ fontSize: toUnits(0.26), gap: toUnits(0.06) }}
      >
        <span>{shifted}</span>
        <span>{char}</span>
      </span>
    );
  }

  return (
    <span
      className="max-w-full overflow-x-clip whitespace-nowrap"
      style={{ fontSize: toUnits(label.length > 1 ? 0.23 : 0.36) }}
    >
      {isLetter(label) ? label.toUpperCase() : label}
    </span>
  );
};

/* "esc" stays a word: its icon is little known. */
const KEY_ICONS: Partial<Record<string, Icon>> = {
  tab: IconArrowBarToRight,
  caps: IconArrowBigUpLine,
  shift: IconArrowBigUp,
  ctrl: IconChevronUp,
  alt: IconOption,
  cmd: IconCommand,
  back: IconBackspace,
  del: IconBackspace,
  enter: IconCornerDownLeft,
};

/** The bump that the index finger finds without looking. */
const HomeMark: FC = () => (
  <span
    className="rounded-full bg-current opacity-50"
    style={{
      position: "absolute",
      bottom: toUnits(0.12),
      width: toUnits(0.22),
      height: toUnits(0.045),
    }}
  />
);

/* In key widths. */
const KEY_GAP = 0.04;

/* A house with a low roof and slightly blunt corners. */
const PEAKED_OUTLINE =
  "polygon(0 100%, 0 47%, 2% 43%, 47% 2%, 50% 0.5%, 53% 2%, 98% 43%, 100% 47%, 100% 100%)";

interface ICorner {
  x: number;
  y: number;
}

/** How far right and down the key goes, also when it is turned. */
function getFarCorner({ x, y, width = 1, height = 1, turn = 0 }: IKeyboardKey): ICorner {
  const angle = (turn * Math.PI) / 180;
  const cos = Math.abs(Math.cos(angle));
  const sin = Math.abs(Math.sin(angle));

  return {
    x: x + (width + width * cos + height * sin) / 2,
    y: y + (height + width * sin + height * cos) / 2,
  };
}

function getUnitStyle(columns: number): CSSProperties {
  return { "--key-unit": `calc(100cqw / ${columns})` } as CSSProperties;
}

function toUnits(count: number): string {
  return `calc(var(--key-unit) * ${count})`;
}

function getMistakeStyle(intensity: number): CSSProperties {
  const percent = Math.round(25 + intensity * 75);

  return {
    "--cap": `color-mix(in oklab, var(--color-error) ${percent}%, var(--color-key))`,
  } as CSSProperties;
}

function isLetter(text: string): boolean {
  return /^\p{L}$/u.test(text);
}

function isModifier({ chars }: IKeyboardKey): boolean {
  return chars.length === 0 || /\s/.test(chars[0]);
}
