"use client";

import type { FC } from "react";

import { useTrain } from "@/contexts/train";
import { usePreferences } from "@/hooks/usePreferences";

/** The numbers of the session while it goes on. */
export const LiveStats: FC = () => {
  const { live, view } = useTrain();
  const { wordsPerSession } = usePreferences().preferences;

  const percent = Math.min(100, (view.totalWords / wordsPerSession) * 100);

  return (
    <div aria-hidden="true" className="flex w-full max-w-md flex-col gap-2 tabular-nums">
      <div className="flex items-baseline justify-between">
        <LiveNumber value={live ? Math.round(live.wpm) : "–"} label="wpm" />
        <LiveNumber
          value={live ? `${Math.floor(live.accuracy)}%` : "–"}
          label="accuracy"
        />
        <LiveNumber value={view.totalWords} label={`of ${wordsPerSession} words`} />
      </div>
      <div className="bg-base-300 h-1.5 overflow-hidden rounded-full">
        <div
          className="bg-primary h-full rounded-full transition-[width] duration-300"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
};

interface ILiveNumberProps {
  value: number | string;
  label: string;
}

const LiveNumber: FC<ILiveNumberProps> = ({ value, label }) => (
  <span className="text-base-content/65 text-sm">
    <span className="text-base-content mr-1.5 text-3xl leading-none font-bold">
      {value}
    </span>
    {label}
  </span>
);
