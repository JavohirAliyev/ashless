"use client";

import { useEffect, useRef, useState } from "react";

/** Eases a number toward `value`; good for live, always-changing counters. */
export default function Counter({
  value, decimals = 0, prefix = "", suffix = "", className = "", duration = 900,
}: {
  value: number; decimals?: number; prefix?: string; suffix?: string; className?: string; duration?: number;
}) {
  const [shown, setShown] = useState(value);
  // Mirrors `shown` so a new target can ease from wherever the last one stopped.
  const current = useRef(value);
  const raf = useRef(0);

  useEffect(() => {
    const from = current.current;
    const start = performance.now();
    const step = (t: number) => {
      const k = Math.min(1, (t - start) / duration);
      const e = 1 - Math.pow(1 - k, 3);
      const next = from + (value - from) * e;
      current.current = next;
      setShown(next);
      if (k < 1) raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf.current);
  }, [value, duration]);

  return (
    <span className={className}>
      {prefix}
      {shown.toLocaleString(undefined, { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}
      {suffix}
    </span>
  );
}
