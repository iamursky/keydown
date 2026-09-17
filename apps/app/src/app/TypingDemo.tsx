"use client";

import { useEffect, useState } from "react";

export function TypingDemo() {
  const [cur, setCur] = useState(true);

  useEffect(() => {
    const id = setInterval(() => setCur((v) => !v), 530);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="border-base-content/30 bg-base-300 mx-auto max-w-3xl overflow-hidden rounded-2xl border shadow-2xl shadow-black/30">
      {/* topbar */}
      <div className="border-base-content/30 text-base-content/50 flex items-center justify-between border-b px-5 py-3 text-xs">
        <div className="flex gap-1.5">
          <span className="bg-base-content/30 h-2.5 w-2.5 rounded-full" />
          <span className="bg-base-content/30 h-2.5 w-2.5 rounded-full" />
          <span className="bg-base-content/30 h-2.5 w-2.5 rounded-full" />
        </div>
        <span>session 04:12</span>
      </div>

      {/* text */}
      <div className="min-h-30 px-7 py-8 text-lg leading-loose">
        <span className="text-base-content/50">The system will </span>
        <span className="text-error bg-error/10 rounded-sm px-0.5">th</span>
        <span className="text-base-content/50">
          en provide additional words containing{" "}
        </span>
        <span className="text-base-content border-primary border-b-2">th</span>
        <span
          className="bg-primary ml-px inline-block h-4.5 w-0.5 align-text-bottom transition-opacity duration-100"
          style={{ opacity: cur ? 1 : 0 }}
        />
        <span className="text-base-content/30">
          ose letter combinations until accuracy improves across each pattern
        </span>
      </div>

      {/* stats */}
      <div className="border-base-content/30 flex flex-wrap gap-x-8 gap-y-2 border-t px-7 py-3.5 text-xs">
        {[
          ["wpm", "67"],
          ["accuracy", "94.2%"],
          ["weakest", "th · tion · ght"],
        ].map(([l, v]) => (
          <div key={l} className="flex items-center gap-2">
            <span className="text-base-content/50">{l}</span>
            <span className="text-primary font-semibold">{v}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
