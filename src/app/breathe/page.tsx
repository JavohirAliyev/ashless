"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { useStore } from "@/lib/store";

const BreathOrb = dynamic(() => import("@/components/three/BreathOrb"), { ssr: false });

type Pattern = { id: string; name: string; note: string; phases: [number, number, number, number] };

const PATTERNS: Pattern[] = [
  { id: "box", name: "Box · 4-4-4-4", note: "Even, steady, hard to get wrong. The default for a reason.", phases: [4, 4, 4, 4] },
  { id: "478", name: "Relaxing · 4-7-8", note: "Long exhale pulls the parasympathetic brake. Best when the urge is spiking.", phases: [4, 7, 8, 0] },
  { id: "coherent", name: "Coherent · 5-5", note: "Six breaths a minute. Nudges heart-rate variability upward.", phases: [5, 0, 5, 0] },
  { id: "calm", name: "Long calm · 4-2-6-2", note: "Gentler than 4-7-8 if the hold makes you tense up.", phases: [4, 2, 6, 2] },
];

const LABELS = ["Breathe in", "Hold", "Breathe out", "Hold"] as const;

export default function Breathe() {
  const { addBreathSession, state } = useStore();
  const [pattern, setPattern] = useState(PATTERNS[0]);
  const [running, setRunning] = useState(false);
  const [phase, setPhase] = useState(0);
  const [t, setT] = useState(0);
  const [cycles, setCycles] = useState(0);
  const [target, setTarget] = useState(6);
  const [finished, setFinished] = useState(false);

  const raf = useRef(0);
  const last = useRef(0);
  const counted = useRef(false);

  const phaseDur = pattern.phases[phase] || 0.001;

  const finish = useCallback(() => {
    setRunning(false);
    setFinished(true);
    if (!counted.current) { addBreathSession(); counted.current = true; }
  }, [addBreathSession]);

  const advance = useCallback(() => {
    setPhase((p) => {
      let next = (p + 1) % 4;
      // skip zero-length phases
      let guard = 0;
      while (pattern.phases[next] === 0 && guard++ < 4) next = (next + 1) % 4;
      if (next <= p) {
        setCycles((c) => {
          const done = c + 1;
          if (done >= target) finish();
          return done;
        });
      }
      return next;
    });
    setT(0);
  }, [pattern, target, finish]);

  useEffect(() => {
    if (!running) { last.current = 0; return; }
    const step = (now: number) => {
      const dt = last.current ? (now - last.current) / 1000 : 0;
      last.current = now;
      setT((prev) => {
        const nt = prev + dt;
        if (nt >= phaseDur) { advance(); return 0; }
        return nt;
      });
      raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf.current);
  }, [running, phaseDur, advance]);

  const k = Math.min(1, t / phaseDur);
  const level = phase === 0 ? k : phase === 1 ? 1 : phase === 2 ? 1 - k : 0;
  const remaining = Math.max(0, Math.ceil(phaseDur - t));

  const start = () => {
    counted.current = false;
    setCycles(0); setPhase(0); setT(0); setFinished(false); setRunning(true);
  };

  const totalSeconds = pattern.phases.reduce((a, b) => a + b, 0) * target;

  return (
    <div className="relative min-h-[100svh] px-5 pb-20 pt-24">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[50vh] grid-fade" aria-hidden />

      <div className="relative mx-auto max-w-6xl">
        <div className="text-center">
          <p className="font-mono text-[12px] uppercase tracking-[0.22em] text-mint/80">Breathing room</p>
          <h1 className="mt-3 text-balance text-[clamp(1.9rem,4.4vw,2.8rem)] font-semibold tracking-[-0.02em]">
            Follow the orb. Nothing else to do.
          </h1>
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_340px] lg:items-start">
          <div className="relative">
            <div className="glass relative aspect-square overflow-hidden rounded-3xl sm:aspect-[4/3]">
              <BreathOrb
                level={level}
                colors={phase === 2 ? ["#12a97c", "#ffc857"] : ["#12a97c", "#4cc9f0"]}
                className="absolute inset-0"
              />

              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <div
                  key={phase}
                  className="font-mono text-[13px] uppercase tracking-[0.3em] text-white/70"
                  style={{ animation: "rise .5s ease both" }}
                >
                  {running ? LABELS[phase] : finished ? "Done" : "Ready"}
                </div>
                <div className="mt-3 font-mono text-[clamp(3rem,9vw,5rem)] font-semibold leading-none tabular-nums text-white">
                  {running ? remaining : finished ? "✓" : target}
                </div>
                {running && (
                  <div className="mt-3 font-mono text-[12px] text-ash">
                    cycle {Math.min(cycles + 1, target)} of {target}
                  </div>
                )}
              </div>

              <div className="absolute inset-x-0 bottom-0 h-1 bg-white/8">
                <div
                  className="h-full bg-mint transition-[width] duration-100"
                  style={{ width: `${((cycles + (running ? k / 4 : 0)) / target) * 100}%` }}
                />
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
              {!running ? (
                <button
                  onClick={start}
                  className="rounded-full bg-mint px-8 py-3.5 text-[15px] font-semibold text-ink transition-transform hover:scale-[1.03]"
                >
                  {finished ? "Go again" : "Begin"}
                </button>
              ) : (
                <button
                  onClick={() => setRunning(false)}
                  className="rounded-full border border-white/15 px-8 py-3.5 text-[15px] font-medium text-white/90 hover:bg-white/5"
                >
                  Pause
                </button>
              )}
              <span className="font-mono text-[12px] text-ash">
                {Math.floor(totalSeconds / 60)}m {totalSeconds % 60}s total
              </span>
            </div>

            {finished && (
              <div className="animate-rise mt-5 rounded-2xl border border-mint/30 bg-mint/[0.07] p-5 text-center">
                <p className="text-[15px] text-mint">
                  That’s {state.breathSessions} session{state.breathSessions === 1 ? "" : "s"} logged.
                </p>
                <p className="mt-1.5 text-[13.5px] leading-relaxed text-ash">
                  Notice the urge is smaller than it was four minutes ago. It would have shrunk
                  anyway — but now you know you can sit in it while it does.
                </p>
              </div>
            )}
          </div>

          <div className="flex flex-col gap-4">
            <div className="glass rounded-2xl p-5">
              <h2 className="text-[14px] font-semibold">Pattern</h2>
              <div className="mt-3 space-y-2">
                {PATTERNS.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => { setPattern(p); setRunning(false); setFinished(false); setCycles(0); setPhase(0); setT(0); }}
                    className={`w-full rounded-xl border p-3.5 text-left transition-colors ${
                      pattern.id === p.id
                        ? "border-mint/45 bg-mint/[0.08]"
                        : "border-white/10 hover:border-white/20 hover:bg-white/[0.03]"
                    }`}
                  >
                    <div className={`text-[13.5px] font-medium ${pattern.id === p.id ? "text-mint" : "text-white/90"}`}>
                      {p.name}
                    </div>
                    <div className="mt-1 text-[12.5px] leading-snug text-ash">{p.note}</div>
                  </button>
                ))}
              </div>
            </div>

            <div className="glass rounded-2xl p-5">
              <div className="flex items-baseline justify-between">
                <h2 className="text-[14px] font-semibold">Cycles</h2>
                <span className="font-mono text-[14px] tabular-nums text-mint">{target}</span>
              </div>
              <input
                type="range" min={2} max={20} value={target}
                onChange={(e) => setTarget(Number(e.target.value))}
                className="mt-4 h-1.5 w-full appearance-none rounded-full accent-mint [&::-webkit-slider-thumb]:size-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-mint"
                style={{ background: `linear-gradient(90deg,#3ee6b0 ${((target - 2) / 18) * 100}%, rgba(255,255,255,.1) ${((target - 2) / 18) * 100}%)` }}
              />
              <p className="mt-3 text-[12.5px] leading-relaxed text-ash">
                Four cycles takes the edge off. Ten is enough to change how the rest of the
                hour feels.
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 p-5">
              <h2 className="text-[14px] font-semibold">Why this works on a craving</h2>
              <p className="mt-2.5 text-[12.5px] leading-relaxed text-ash">
                A craving arrives with a sympathetic surge — heart rate up, chest tight, attention
                narrowed onto one object. A slow, longer exhale is the most direct voluntary lever
                you have on that system. You aren’t distracting yourself. You’re turning the
                physical volume down while the urge does its three minutes.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
