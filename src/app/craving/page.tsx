"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { useStore } from "@/lib/store";
import { cravingCurve } from "@/lib/health";

const DURATION = 180; // seconds

const TRIGGERS = [
  "Coffee", "After a meal", "Stress", "Alcohol", "Boredom",
  "Driving", "Phone call", "Someone smoking", "Waking up", "Celebrating",
];

const PROMPTS = [
  { t: 0, text: "Name it. Say to yourself: this is a craving. It is a sensation, not an instruction." },
  { t: 25, text: "Find where it actually lives in your body. Throat? Chest? Hands? Put your attention there instead of on the cigarette." },
  { t: 50, text: "Long exhale. Six counts out, longer than the way in. Do that three times." },
  { t: 75, text: "This is the crest. It genuinely does not get worse than this — the curve turns down from here." },
  { t: 100, text: "Drink water, cold. Occupy the mouth and hands. Both are asking for something to do." },
  { t: 125, text: "Remember what triggered it. That information is worth more than the cigarette was." },
  { t: 150, text: "Almost through. You are proving to your own brain that the urge expires on its own." },
];

function ring(p: number, r = 78) {
  const c = 2 * Math.PI * r;
  return { strokeDasharray: c, strokeDashoffset: c * (1 - p) };
}

export default function Craving() {
  const { logCraving, state } = useStore();
  const [stage, setStage] = useState<"setup" | "riding" | "done">("setup");
  const [intensity, setIntensity] = useState(7);
  const [trigger, setTrigger] = useState(TRIGGERS[0]);
  const [elapsed, setElapsed] = useState(0);
  const [outcome, setOutcome] = useState<boolean | null>(null);
  const raf = useRef(0);
  const startAt = useRef(0);

  useEffect(() => {
    if (stage !== "riding") return;
    startAt.current = performance.now();
    const step = (now: number) => {
      const e = (now - startAt.current) / 1000;
      setElapsed(e);
      if (e >= DURATION) { setStage("done"); setOutcome(true); logCraving({ t: Date.now(), intensity, trigger, survived: true }); return; }
      raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf.current);
  }, [stage, intensity, trigger, logCraving]);

  const p = Math.min(1, elapsed / DURATION);
  const urge = cravingCurve(p) * (intensity / 10);
  const prompt = useMemo(() => [...PROMPTS].reverse().find((x) => elapsed >= x.t) ?? PROMPTS[0], [elapsed]);
  const mmss = `${String(Math.floor((DURATION - elapsed) / 60)).padStart(1, "0")}:${String(Math.max(0, Math.floor((DURATION - elapsed) % 60))).padStart(2, "0")}`;

  const surviveCount = state.cravings.filter((c) => c.survived).length;

  return (
    <div className="relative min-h-[100svh] px-5 pb-20 pt-24">
      <div
        className="pointer-events-none absolute left-1/2 top-10 size-[42rem] -translate-x-1/2 rounded-full blur-3xl transition-opacity duration-700"
        style={{
          background: `radial-gradient(circle, rgba(255,107,61,${0.05 + urge * 0.16}), transparent 62%)`,
        }}
        aria-hidden
      />

      <div className="relative mx-auto max-w-3xl">
        {stage === "setup" && (
          <div className="animate-rise">
            <p className="font-mono text-[12px] uppercase tracking-[0.22em] text-ember">Craving SOS</p>
            <h1 className="mt-3 text-balance text-[clamp(1.9rem,5vw,3rem)] font-semibold leading-[1.05] tracking-[-0.02em]">
              Three minutes. Then it’s gone whether you smoke or not.
            </h1>
            <p className="mt-4 max-w-xl text-[15.5px] leading-relaxed text-ash">
              Two quick questions first — they take eight seconds and they’re what turns tonight
              into a pattern you can see later.
            </p>

            <div className="glass mt-9 rounded-3xl p-7">
              <div className="flex items-baseline justify-between">
                <span className="font-mono text-[11.5px] uppercase tracking-[0.18em] text-ash">how bad is it</span>
                <span className="font-mono text-[22px] font-semibold tabular-nums text-ember">{intensity}/10</span>
              </div>
              <input
                type="range" min={1} max={10} value={intensity}
                onChange={(e) => setIntensity(Number(e.target.value))}
                className="mt-4 h-1.5 w-full appearance-none rounded-full [&::-webkit-slider-thumb]:size-5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-ember [&::-webkit-slider-thumb]:shadow-[0_0_0_6px_rgba(255,107,61,.18)]"
                style={{ background: `linear-gradient(90deg,#ff6b3d ${((intensity - 1) / 9) * 100}%, rgba(255,255,255,.1) ${((intensity - 1) / 9) * 100}%)` }}
              />

              <div className="mt-8 font-mono text-[11.5px] uppercase tracking-[0.18em] text-ash">what set it off</div>
              <div className="mt-3 flex flex-wrap gap-2">
                {TRIGGERS.map((t) => (
                  <button
                    key={t}
                    onClick={() => setTrigger(t)}
                    className={`rounded-full border px-3.5 py-1.5 text-[13px] transition-colors ${
                      trigger === t
                        ? "border-ember/50 bg-ember/15 text-ember"
                        : "border-white/12 text-ash hover:border-white/25 hover:text-white"
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>

              <button
                onClick={() => { setElapsed(0); setStage("riding"); }}
                className="mt-8 w-full rounded-2xl bg-ember py-4 text-[15.5px] font-semibold text-ink transition-transform hover:scale-[1.01]"
              >
                Start the three minutes
              </button>
            </div>

            {state.cravings.length > 0 && (
              <p className="mt-5 text-center text-[13.5px] text-ash">
                You’ve ridden out <span className="text-mint">{surviveCount}</span> before. This is
                the same shape as those.
              </p>
            )}
          </div>
        )}

        {stage === "riding" && (
          <div className="flex flex-col items-center pt-4 text-center">
            <div className="relative">
              <svg viewBox="0 0 180 180" className="size-[min(72vw,320px)] -rotate-90">
                <circle cx="90" cy="90" r="78" fill="none" stroke="rgba(255,255,255,.07)" strokeWidth="4" />
                <circle
                  cx="90" cy="90" r="78" fill="none" strokeWidth="4" strokeLinecap="round"
                  stroke={p > 0.55 ? "#3ee6b0" : "#ff6b3d"}
                  style={{ ...ring(p), transition: "stroke .8s linear" }}
                />
                <circle
                  cx="90" cy="90" r={60 + urge * 16} fill={p > 0.55 ? "rgba(62,230,176,.07)" : "rgba(255,107,61,.09)"}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="font-mono text-[clamp(2.6rem,10vw,3.6rem)] font-semibold leading-none tabular-nums text-white">
                  {mmss}
                </span>
                <span className="mt-2 font-mono text-[11.5px] uppercase tracking-[0.2em] text-ash">
                  urge {Math.round(urge * 100)}%
                </span>
              </div>
            </div>

            <div key={prompt.t} className="animate-rise mt-8 max-w-md">
              <p className="text-[17px] leading-relaxed text-white/90">{prompt.text}</p>
            </div>

            <div className="mt-8 flex w-full max-w-sm gap-2.5">
              <Link
                href="/breathe"
                className="flex-1 rounded-full border border-white/12 py-3 text-[13.5px] text-ash transition-colors hover:text-white"
              >
                Breathe with me
              </Link>
              <button
                onClick={() => {
                  setStage("done"); setOutcome(false);
                  logCraving({ t: Date.now(), intensity, trigger, survived: false });
                }}
                className="flex-1 rounded-full border border-white/12 py-3 text-[13.5px] text-ash transition-colors hover:text-white"
              >
                I smoked
              </button>
            </div>
            <p className="mt-4 max-w-xs font-mono text-[11px] leading-relaxed text-ash/50">
              Honesty here costs nothing and makes the pattern real.
            </p>
          </div>
        )}

        {stage === "done" && (
          <div className="animate-rise pt-6 text-center">
            <div
              className={`mx-auto grid size-20 place-items-center rounded-full text-3xl ${
                outcome ? "bg-mint/15 text-mint" : "bg-white/5 text-ash"
              }`}
            >
              {outcome ? "✓" : "•"}
            </div>
            <h1 className="mt-6 text-balance text-[clamp(1.7rem,4.5vw,2.6rem)] font-semibold tracking-[-0.02em]">
              {outcome ? "It passed. You did nothing, and it passed." : "Logged. That's the useful part."}
            </h1>
            <p className="mx-auto mt-4 max-w-lg text-[15.5px] leading-relaxed text-ash">
              {outcome
                ? `A ${intensity}/10 urge triggered by "${trigger.toLowerCase()}", gone in three minutes without a cigarette. Your brain just got evidence it didn't have before.`
                : `A ${intensity}/10 urge from "${trigger.toLowerCase()}" won this one. That's a data point, not a verdict — the next one from the same trigger is the one to plan for.`}
            </p>

            <div className="glass mx-auto mt-8 max-w-md rounded-2xl p-6 text-left">
              <div className="font-mono text-[11.5px] uppercase tracking-[0.18em] text-ash">your record</div>
              <div className="mt-3 flex items-end gap-4">
                <div>
                  <div className="font-mono text-[28px] font-semibold text-mint">{surviveCount}</div>
                  <div className="text-[12px] text-ash">ridden out</div>
                </div>
                <div>
                  <div className="font-mono text-[28px] font-semibold text-white/60">{state.cravings.length}</div>
                  <div className="text-[12px] text-ash">logged in total</div>
                </div>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <button
                onClick={() => { setStage("setup"); setElapsed(0); setOutcome(null); }}
                className="rounded-full border border-white/15 px-6 py-3 text-[14.5px] text-white/90 hover:bg-white/5"
              >
                Log another
              </button>
              <Link
                href="/dashboard"
                className="rounded-full bg-mint px-6 py-3 text-[14.5px] font-semibold text-ink transition-transform hover:scale-[1.03]"
              >
                Back to the dashboard
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
