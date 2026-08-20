"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { MILESTONES, computeStats, humanize } from "@/lib/health";
import { useStore, useTick } from "@/lib/store";

const JourneyScene = dynamic(() => import("@/components/three/JourneyScene"), { ssr: false });

const ORGAN_COLOR: Record<string, string> = {
  heart: "#ff6b3d",
  blood: "#ff8fa3",
  lungs: "#3ee6b0",
  brain: "#c58cff",
  senses: "#ffc857",
  body: "#4cc9f0",
};

export default function Journey() {
  const { state, hydrated } = useStore();
  const now = useTick(30000);
  const stats = useMemo(() => computeStats(state.profile, now), [state.profile, now]);

  const wrap = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const el = wrap.current;
      if (!el) return;
      const total = el.scrollHeight - window.innerHeight;
      const p = total > 0 ? Math.min(1, Math.max(0, -el.getBoundingClientRect().top / total)) : 0;
      setProgress(p);
      setActive(Math.min(MILESTONES.length - 1, Math.floor(p * MILESTONES.length + 0.35)));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const reached = hydrated ? stats.reached : new Set<string>();
  const m = MILESTONES[active];
  const isReached = reached.has(m.id);

  return (
    <div ref={wrap} className="relative" style={{ height: `${MILESTONES.length * 85 + 100}vh` }}>
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <JourneyScene
          progress={progress}
          reachedIds={reached}
          activeIndex={active}
          className="absolute inset-0"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-ink/85 via-ink/20 to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-ink to-transparent" />

        <div className="relative flex h-full items-center px-5">
          <div className="mx-auto w-full max-w-6xl">
            <div className="max-w-lg">
              <div className="flex items-center gap-3">
                <span
                  className="size-2.5 rounded-full"
                  style={{ background: ORGAN_COLOR[m.organ], boxShadow: `0 0 14px ${ORGAN_COLOR[m.organ]}` }}
                />
                <span className="font-mono text-[11.5px] uppercase tracking-[0.22em]" style={{ color: ORGAN_COLOR[m.organ] }}>
                  {m.organ}
                </span>
                <span className="font-mono text-[11.5px] text-ash">·</span>
                <span className="font-mono text-[11.5px] text-ash">
                  {active + 1} of {MILESTONES.length}
                </span>
              </div>

              <div key={m.id} className="animate-rise">
                <div className="mt-4 font-mono text-[clamp(2rem,5vw,3.2rem)] font-semibold leading-none tracking-tight text-white">
                  {m.label}
                </div>
                <h2 className="mt-4 text-[clamp(1.4rem,3vw,2rem)] font-semibold leading-tight tracking-[-0.02em] text-white">
                  {m.title}
                </h2>
                <p className="mt-4 max-w-md text-[15.5px] leading-relaxed text-ash">{m.body}</p>
              </div>

              <div className="mt-7 inline-flex items-center gap-2.5 rounded-full border px-4 py-2 text-[13px] transition-colors"
                style={{
                  borderColor: isReached ? "rgba(62,230,176,.4)" : "rgba(255,255,255,.12)",
                  background: isReached ? "rgba(62,230,176,.09)" : "transparent",
                  color: isReached ? "#3ee6b0" : "#8b93a1",
                }}
              >
                {isReached ? (
                  <>✓ You passed this one</>
                ) : hydrated ? (
                  <>Ahead of you — {humanize(Math.max(0, m.at - stats.totalDays * 24))} from now</>
                ) : (
                  <>Loading your progress…</>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="pointer-events-none absolute bottom-0 left-0 right-0 px-5 pb-7">
          <div className="mx-auto flex max-w-6xl items-center gap-4">
            <div className="h-1 flex-1 overflow-hidden rounded-full bg-white/10">
              <div className="h-full rounded-full bg-gradient-to-r from-mint-deep to-mint" style={{ width: `${progress * 100}%` }} />
            </div>
            <span className="font-mono text-[11px] text-ash">
              {progress < 0.02 ? "scroll to fly" : `${Math.round(progress * 100)}%`}
            </span>
          </div>
        </div>

        <div className="pointer-events-none absolute right-5 top-1/2 hidden -translate-y-1/2 flex-col gap-2.5 md:flex">
          {MILESTONES.map((mm, i) => (
            <span
              key={mm.id}
              className="block rounded-full transition-all duration-300"
              style={{
                width: i === active ? 22 : 8,
                height: 3,
                background: reached.has(mm.id) ? "#3ee6b0" : "rgba(255,255,255,.2)",
              }}
            />
          ))}
        </div>
      </div>

      <div className="pointer-events-none sticky top-0 flex h-0 items-start justify-center" />

      <div className="absolute bottom-0 left-0 right-0 z-10 bg-gradient-to-t from-ink via-ink to-transparent px-5 pb-20 pt-32 text-center">
        <h2 className="text-balance text-[clamp(1.7rem,4vw,2.6rem)] font-semibold tracking-[-0.02em]">
          Fifteen years, and the ledger closes.
        </h2>
        <p className="mx-auto mt-4 max-w-lg text-[15px] leading-relaxed text-ash">
          Every node behind you was built by doing nothing at the right moment. That’s the
          entire mechanism.
        </p>
        <Link
          href="/dashboard"
          className="mt-7 inline-block rounded-full bg-mint px-7 py-3.5 text-[15px] font-semibold text-ink transition-transform hover:scale-[1.03]"
        >
          See where I actually am
        </Link>
      </div>
    </div>
  );
}
