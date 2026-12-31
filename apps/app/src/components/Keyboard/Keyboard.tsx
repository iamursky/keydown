import type { IKeyboardKey } from "@/utils/keyboards";
import type { CSSProperties, FC } from "react";

import { clsx } from "clsx";

interface IKeyboardProps {
  keys: IKeyboardKey[];
  /** The keys to press now. */
  activeKeyIds?: string[];
  /** Letters that are not open yet. */
  lockedLetters?: ReadonlySet<string>;
}

/** A drawing of a keyboard. The keys can be anywhere, so it fits split ones too. */
export const Keyboard: FC<IKeyboardProps> = ({
  keys,
  activeKeyIds = [],
  lockedLetters,
}) => {
  const columns = Math.max(...keys.map(({ x, width = 1 }) => x + width));
  const rows = Math.max(...keys.map(({ y }) => y + 1));

  return (
    <div
      aria-hidden="true"
      className="relative mx-auto w-full max-w-xl text-xs select-none"
      style={{ aspectRatio: `${columns} / ${rows}` }}
    >
      {keys.map((key) => (
        <div
          key={key.id}
          data-key={key.id}
          className="absolute p-0.5"
          style={getKeyStyle(key, columns, rows)}
        >
          <div
            className={clsx(
              "flex h-full w-full items-center justify-center overflow-hidden rounded-md border transition-colors duration-100",
              activeKeyIds.includes(key.id)
                ? "border-primary bg-primary text-primary-content font-bold"
                : lockedLetters?.has(key.chars[0])
                  ? "border-base-content/10 text-base-content/20"
                  : "border-base-content/30 text-base-content/70",
              { "underline underline-offset-4": key.isHome },
            )}
          >
            {key.label}
          </div>
        </div>
      ))}
    </div>
  );
};

function getKeyStyle(
  { x, y, width = 1 }: IKeyboardKey,
  columns: number,
  rows: number,
): CSSProperties {
  return {
    left: `${(x / columns) * 100}%`,
    top: `${(y / rows) * 100}%`,
    width: `${(width / columns) * 100}%`,
    height: `${100 / rows}%`,
  };
}
