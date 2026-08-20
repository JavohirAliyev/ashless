"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Reveal from "@/components/ui/Reveal";
import { cravingCurve } from "@/lib/health";

const DEMO_MS = 12000;

const PATH = (() => {
  const pts: string[] = [];
  for (let i = 0; i <= 120; i++) {
    const t = i / 120;
    pts.push(`${(t * 600).toFixed(1)},${(150 - cravingCurve(t) * 128).toFixed(1)}`);
  }
  return `M ${pts.join(" L ")}`;
})();

export default function CravingDemo() {
  const [holding, setHolding] = useState(false);
  const [p, setP] = useState(0);
  const [done, setDone] = useState(false);
  const raf = useRef(0);
  const last = useRef(0);

  useEffect(() => {
    const step = (now: number) => {
      const dt = last.current ? now - last.current : 16;
      last.current = now;
      setP((prev) => {
        const next = holding ? prev + dt / DEMO_MS : prev - dt / (DEMO_MS * 0.7);
        if (next >= 1) { setDone(true); return 1; }
        return Math.max(0, next);
      });
      raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
    return () => { cancelAnimationFrame(raf.current); last.current = 0; };
  }, [holding]);

  const intensity = cravingCurve(p);
  const markerX = p * 600;
  const markerY = 150 - intensity * 128;

  return (
    <section className="relative z-10 border-t border-white/10 bg-ink px-5 py-24">
      <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-[1fr_1.15fr] lg:items-center">
        <Reveal>
          <p className="text-[12px] uppercase tracking-[0.22em] text-ember/90">The three-minute lie</p>
          <h2 className="mt-3 text-balance text-[clamp(1.9rem,4.4vw,3rem)] font-semibold leading-[1.05] tracking-[-0.02em]">
            A craving feels permanent. It has a shape, and the shape ends.
          </h2>
          <p className="mt-4 max-w-lg text-[15.5px] leading-relaxed text-ash">
            Nicotine cravings rise hard, crest inside a minute, and fade over the next three to
            five — whether or not you smoke. Smoking simply resets the timer and teaches your
            brain the urge works.
          </p>
          <p className="mt-4 max-w-lg text-[15.5px] leading-relaxed text-ash">
            Hold the button. Ride one out at twelve-second speed. Then do it for real when
            it counts.
          </p>
          <Link
            href="/craving"
            className="mt-7 inline-flex items-center gap-2 rounded-full border border-ember/40 bg-ember/10 px-5 py-2.5 text-[14px] font-medium text-ember transition-colors hover:bg-ember/20"
          >
            Open the real thing <span aria-hidden>→</span>
          </Link>
        </Reveal>

        <Reveal delay={120}>
          <div className="glass rounded-3xl p-6 sm:p-8">
            <div className="flex items-baseline justify-between">
              <span className="font-mono text-[11.5px] uppercase tracking-[0.16em] text-ash">urge intensity</span>
              <span className="font-mono text-[13px] tabular-nums text-white">
                {Math.round(intensity * 100)}%
              </span>
            </div>

            <svg viewBox="0 0 600 160" className="mt-4 w-full overflow-visible">
              <defs>
                <linearGradient id="cg" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#ff6b3d" />
                  <stop offset="55%" stopColor="#ffc857" />
                  <stop offset="100%" stopColor="#3ee6b0" />
                </linearGradient>
                <linearGradient id="cgf" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#ff6b3d" stopOpacity="0.28" />
                  <stop offset="100%" stopColor="#ff6b3d" stopOpacity="0" />
                </linearGradient>
              </defs>
              <line x1="0" y1="150" x2="600" y2="150" stroke="rgba(255,255,255,.12)" />
              <path d={`${PATH} L 600,150 L 0,150 Z`} fill="url(#cgf)" opacity={0.7} />
              <path d={PATH} fill="none" stroke="rgba(255,255,255,.14)" strokeWidth="2" />
              <path
                d={PATH}
                fill="none"
                stroke="url(#cg)"
                strokeWidth="3"
                strokeLinecap="round"
                pathLength={1}
                strokeDasharray={1}
                strokeDashoffset={1 - p}
              />
              <circle cx={markerX} cy={markerY} r="14" fill="#ff6b3d" opacity={0.16 * (1 - p) + 0.05} />
              <circle cx={markerX} cy={markerY} r="5.5" fill={p > 0.62 ? "#3ee6b0" : "#ffc857"} />
              {[0.26, 1].map((m) => (
                <line key={m} x1={m * 600} y1={0} x2={m * 600} y2={150} stroke="rgba(255,255,255,.08)" strokeDasharray="3 5" />
              ))}
              <text x="160" y="20" fill="#8b93a1" fontSize="11" fontFamily="monospace">peak · ~60s</text>
              <text x="500" y="20" fill="#8b93a1" fontSize="11" fontFamily="monospace">gone · ~5min</text>
            </svg>

            <button
              onPointerDown={() => { setHolding(true); setDone(false); }}
              onPointerUp={() => setHolding(false)}
              onPointerLeave={() => setHolding(false)}
              onPointerCancel={() => setHolding(false)}
              className={`relative mt-6 w-full select-none overflow-hidden rounded-2xl border py-5 text-[15px] font-semibold transition-all ${
                done
                  ? "border-mint/50 bg-mint/15 text-mint"
                  : holding
                    ? "border-ember/60 bg-ember/20 text-white scale-[.99]"
                    : "border-white/15 bg-white/5 text-white/90 hover:border-white/25"
              }`}
            >
              <span
                className="absolute inset-y-0 left-0 bg-gradient-to-r from-ember/30 to-mint/30 transition-[width] duration-100"
                style={{ width: `${p * 100}%` }}
              />
              <span className="relative">
                {done ? "It passed. You did nothing, and it passed." : holding ? "Holding… don't let go" : "Press and hold to ride it out"}
              </span>
            </button>

            <p className="mt-3 text-center font-mono text-[11.5px] text-ash/70">
              {done ? "that is the whole trick" : `${(DEMO_MS / 1000 * (1 - p)).toFixed(1)}s remaining`}
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
