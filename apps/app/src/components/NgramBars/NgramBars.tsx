import type { CSSProperties, FC } from "react";

import { clsx } from "clsx";

export interface INgramBar {
  ngram: string;
  value: number;
}

interface INgramBarsProps {
  items: INgramBar[];
  color: "error" | "warning";
  unit?: string;
}

/** Letter combinations as keycaps, each with a bar for its number. */
export const NgramBars: FC<INgramBarsProps> = ({ items, color, unit = "" }) => {
  const max = Math.max(1, ...items.map(({ value }) => value));

  return (
    <ul className="flex flex-col gap-2.5">
      {items.map(({ ngram, value }) => (
        <li key={ngram} className="flex items-center gap-4">
          <span className="flex w-24 shrink-0 gap-0.5">
            {Array.from(ngram, (char, i) => (
              <span
                key={i}
                className="keycap h-8 w-7.5"
                style={{ "--key-unit": "1.9rem" } as CSSProperties}
              >
                <span className="text-sm">{KEY_NAMES[char] ?? char.toUpperCase()}</span>
              </span>
            ))}
          </span>
          <span className="bg-base-content/8 h-1.5 flex-1 overflow-hidden rounded-full">
            <span
              className={clsx("block h-full rounded-full", {
                "bg-error": color === "error",
                "bg-warning": color === "warning",
              })}
              style={{ width: `${(value / max) * 100}%` }}
            />
          </span>
          <span className="w-16 text-right font-semibold whitespace-nowrap tabular-nums">
            {value}
            {unit}
          </span>
        </li>
      ))}
    </ul>
  );
};

const KEY_NAMES: Partial<Record<string, string>> = { " ": "␣", "\n": "↵" };
