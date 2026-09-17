"use client";

import { useEffect, useRef, useState } from "react";

function useReveal(threshold = 0.12) {
  const ref = useRef(null);
  const [vis, setVis] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const obs = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setVis(true);
          obs.disconnect();
        }
      },
      { threshold },
    );

    obs.observe(el);

    return () => obs.disconnect();
  }, [threshold]);

  return [ref, vis];
}

export function Reveal({
  children,
  className = "",
  id,
  as: Tag = "section",
}: {
  children: React.ReactNode;
  className?: string;
  id?: string;
  as?: React.ElementType;
}) {
  const [ref, vis] = useReveal();
  return (
    <Tag
      ref={ref}
      id={id}
      className={`transition-all duration-700 ${vis ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"} ${className}`}
    >
      {children}
    </Tag>
  );
}
