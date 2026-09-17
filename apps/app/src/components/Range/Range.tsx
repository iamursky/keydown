"use client";

import type { Icon } from "@tabler/icons-react";
import type { CSSProperties, FC, InputHTMLAttributes } from "react";

import clsx from "clsx";
import { useEffect, useRef } from "react";

type TRangeProps = InputHTMLAttributes<HTMLInputElement> & {
  icon: Icon;
  label: string;
  minLabel: string;
  maxLabel: string;
  showValue?: boolean;
  valueSuffix?: string;
};

const LABEL_TO_VALUE_GAP = 5;

export const Range: FC<TRangeProps> = ({
  icon: Icon,
  label,
  minLabel,
  maxLabel,
  className,
  showValue = false,
  valueSuffix = "",
  ...props
}) => {
  const min = Number(props.min ?? 0);
  const max = Number(props.max ?? 100);
  const value = Number(props.value ?? min);

  const labelRef = useRef<HTMLDivElement>(null);
  const valueRef = useRef<HTMLSpanElement>(null);
  const sliderRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const labelW = labelRef.current?.offsetWidth ?? 0;
    const valueHalfW = (valueRef.current?.offsetWidth ?? 0) / 2;
    sliderRef.current?.style.setProperty(
      "--clamp-min",
      `${labelW + LABEL_TO_VALUE_GAP + valueHalfW}px`,
    );
  }, [value]);

  const style = {
    "--min": min,
    "--max": max,
    "--val": value,
  } as CSSProperties;

  return (
    <div className={clsx("flex flex-col", className)}>
      <div
        ref={labelRef}
        className="text-base-content mb-1 inline-flex items-center gap-1 self-start"
      >
        <Icon size={20} />
        <span>{label}</span>
      </div>
      <div ref={sliderRef} className="relative" style={style}>
        {showValue && (
          <span
            ref={valueRef}
            className="text-primary pointer-events-none absolute -top-2 -translate-x-1/2 -translate-y-full leading-none"
            style={{
              left: "clamp(var(--clamp-min, 0px), calc((var(--val) - var(--min)) / (var(--max) - var(--min)) * (100% - 20px) + 10px), calc(100% - 0.75em))",
            }}
          >
            {value}
            {valueSuffix}
          </span>
        )}
        <input type="range" className="range range-accent range-xs w-full" {...props} />
      </div>
      <div className="text-base-content/50 mt-1 flex justify-between px-0.5 text-xs">
        <span>{minLabel}</span>
        <span>{maxLabel}</span>
      </div>
    </div>
  );
};
