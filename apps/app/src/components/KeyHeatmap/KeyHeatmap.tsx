import type { FC } from "react";

export type TKeyboardLayout = "qwerty" | "colemak" | "colemak-dh" | "dvorak" | "workman";

interface IKeyHeatmapProps {
  data: Record<string, number>;
  layout?: TKeyboardLayout;
}

export const KeyHeatmap: FC<IKeyHeatmapProps> = ({ data, layout = "qwerty" }) => {
  const maxCount = Math.max(1, ...Object.values(data));
  const rows = KEYBOARD_LAYOUTS[layout];

  return (
    <div className="flex flex-col items-center gap-1.5">
      {rows.map((row, rowIndex) => (
        <div key={rowIndex} className="flex gap-1.5">
          {row.map((key) => {
            const count = data[key] ?? 0;
            const intensity = Math.round((count / maxCount) * 100);

            return (
              <div
                key={key}
                className="tooltip"
                data-tip={`${key.toUpperCase()}: ${count}`}
              >
                <kbd
                  className="kbd min-w-8 cursor-default select-none"
                  style={{
                    backgroundColor: `color-mix(in oklab, var(--color-error) ${intensity}%, var(--color-base-200))`,
                    borderColor: `color-mix(in oklab, var(--color-error) ${intensity}%, var(--color-base-300))`,
                    color:
                      intensity > 55
                        ? "var(--color-error-content)"
                        : "var(--color-base-content)",
                  }}
                >
                  {key}
                </kbd>
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
};

const KEYBOARD_LAYOUTS: Record<TKeyboardLayout, string[][]> = {
  qwerty: [
    ["q", "w", "e", "r", "t", "y", "u", "i", "o", "p"],
    ["a", "s", "d", "f", "g", "h", "j", "k", "l"],
    ["z", "x", "c", "v", "b", "n", "m"],
  ],
  colemak: [
    ["q", "w", "f", "p", "g", "j", "l", "u", "y"],
    ["a", "r", "s", "t", "d", "h", "n", "e", "i", "o"],
    ["z", "x", "c", "v", "b", "k", "m"],
  ],
  "colemak-dh": [
    ["q", "w", "f", "p", "b", "j", "l", "u", "y"],
    ["a", "r", "s", "t", "g", "m", "n", "e", "i", "o"],
    ["z", "x", "c", "d", "v", "k", "h"],
  ],
  dvorak: [
    ["p", "y", "f", "g", "c", "r", "l"],
    ["a", "o", "e", "u", "i", "d", "h", "t", "n", "s"],
    ["q", "j", "k", "x", "b", "m", "w", "v", "z"],
  ],
  workman: [
    ["q", "d", "r", "w", "b", "j", "f", "u", "p"],
    ["a", "s", "h", "t", "g", "y", "n", "e", "o", "i"],
    ["z", "x", "m", "c", "v", "k", "l"],
  ],
};
