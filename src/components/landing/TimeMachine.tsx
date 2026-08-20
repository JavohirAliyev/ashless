"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useMemo, useState } from "react";
import { MILESTONES, computeStats, formatMoney, humanize, DEFAULT_PROFILE } from "@/lib/health";
import Counter from "@/components/ui/Counter";
import Reveal from "@/components/ui/Reveal";

const LungHealth = dynamic(() => import("@/components/three/LungHealth"), {
  ssr: false,
  loading: () => <div className="grid h-full w-full place-items-center text-[12px] text-ash">loading lungs…</div>,
});

const MAX_HOURS = 24 * 365 * 15;
const EPOCH = Date.UTC(2020, 0, 1);

/** Slider is linear in feel but logarithmic in time, so the first hours get real estate. */
function sliderToHours(v: number) {
  return Math.pow(10, v * Math.log10(MAX_HOURS + 1)) - 1;
}

export default function TimeMachine() {
  const [v, setV] = useState(0.42);
  const hours = useMemo(() => sliderToHours(v), [v]);

  // Fixed epoch rather than Date.now(): only the *elapsed* time matters here, and keeping
  // it deterministic makes the render pure and the server/client output identical.
  const stats = useMemo(() => {
    const quitDate = new Date(EPOCH).toISOString();
    return computeStats({ ...DEFAULT_PROFILE, quitDate }, EPOCH + hours * 3.6e6);
  }, [hours]);

  const current = useMemo(() => {
    const passed = MILESTONES.filter((m) => hours >= m.at);
    return passed[passed.length - 1] ?? null;
  }, [hours]);

  const next = useMemo(() => MILESTONES.find((m) => hours < m.at) ?? null, [hours]);

  return (
    <section id="time-machine" className="relative z-10 border-t border-white/10 bg-ink px-5 py-24">
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <p className="text-[12px] uppercase tracking-[0.22em] text-mint/80">The time machine</p>
          <h2 className="mt-3 max-w-2xl text-balance text-[clamp(1.9rem,4.4vw,3rem)] font-semibold leading-[1.05] tracking-[-0.02em]">
            Drag the slider. Watch fifteen years of repair happen in four seconds.
          </h2>
          <p className="mt-4 max-w-xl text-[15.5px] leading-relaxed text-ash">
            Every dark particle is tar-choked tissue. Every bright one is tissue that has
            already recovered. This is what the published cessation timeline looks like when
            you stop reading it and start seeing it.
          </p>
        </Reveal>

        <div className="mt-12 grid gap-8 lg:grid-cols-[1.05fr_1fr]">
          <Reveal className="relative">
            <div className="glass relative aspect-square overflow-hidden rounded-3xl">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,rgba(62,230,176,0.10),transparent_65%)]" />
              <LungHealth health={stats.healthScore} className="absolute inset-0" />
              <div className="absolute left-5 top-5 rounded-full border border-white/10 bg-ink/70 px-3 py-1.5 text-[12px] backdrop-blur">
                <span className="text-ash">recovery </span>
                <span className="font-mono tabular-nums text-mint">
                  <Counter value={stats.healthScore * 100} decimals={1} suffix="%" duration={400} />
                </span>
              </div>
              <div className="absolute bottom-5 left-1/2 -translate-x-1/2 text-center">
                <div className="font-mono text-[13px] text-ash">time since last cigarette</div>
                <div className="text-2xl font-semibold tracking-tight text-white">{humanize(hours)}</div>
              </div>
            </div>

            <div className="mt-6">
              <input
                type="range"
                min={0}
                max={1}
                step={0.001}
                value={v}
                onChange={(e) => setV(Number(e.target.value))}
                aria-label="Time since quitting"
                className="h-1.5 w-full cursor-grab appearance-none rounded-full bg-white/10 accent-mint active:cursor-grabbing [&::-webkit-slider-thumb]:size-5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-mint [&::-webkit-slider-thumb]:shadow-[0_0_0_6px_rgba(62,230,176,0.18)]"
                style={{
                  background: `linear-gradient(90deg, #3ee6b0 ${v * 100}%, rgba(255,255,255,0.10) ${v * 100}%)`,
                }}
              />
              <div className="mt-2 flex justify-between font-mono text-[11px] text-ash/70">
                <span>now</span><span>1 day</span><span>1 month</span><span>1 year</span><span>15 years</span>
              </div>
            </div>
          </Reveal>

          <Reveal delay={100} className="flex flex-col gap-4">
            <div className="glass rounded-2xl p-6">
              <div className="text-[12px] uppercase tracking-[0.2em] text-ash">Just happened</div>
              {current ? (
                <>
                  <div className="mt-3 flex items-baseline gap-3">
                    <span className="text-xl font-semibold text-white">{current.title}</span>
                    <span className="rounded-full bg-mint/15 px-2.5 py-0.5 font-mono text-[11.5px] text-mint">
                      {current.label}
                    </span>
                  </div>
                  <p className="mt-3 text-[14.5px] leading-relaxed text-ash">{current.body}</p>
                </>
              ) : (
                <p className="mt-3 text-[14.5px] leading-relaxed text-ash">
                  You just stubbed it out. Nicotine peaks, adrenaline drops, and the countdown
                  to the first repair — twenty minutes — has started.
                </p>
              )}
            </div>

            {next && (
              <div className="rounded-2xl border border-dashed border-white/12 p-6">
                <div className="text-[12px] uppercase tracking-[0.2em] text-ash/70">Coming up</div>
                <div className="mt-2 flex items-baseline gap-3">
                  <span className="text-[15px] font-medium text-white/70">{next.title}</span>
                  <span className="font-mono text-[11.5px] text-ash">at {next.label}</span>
                </div>
              </div>
            )}

            <div className="grid grid-cols-3 gap-3">
              {[
                { label: "not smoked", value: stats.cigsAvoided, dec: 0, suffix: "" },
                { label: "saved", value: stats.moneySaved, dec: 0, prefix: "$" },
                { label: "life back", value: stats.lifeMinutes / 1440, dec: 1, suffix: "d" },
              ].map((s) => (
                <div key={s.label} className="glass rounded-2xl p-4">
                  <div className="font-mono text-[19px] font-semibold tabular-nums text-mint">
                    <Counter value={s.value} decimals={s.dec} prefix={s.prefix ?? ""} suffix={s.suffix ?? ""} duration={400} />
                  </div>
                  <div className="mt-1 text-[11.5px] text-ash">{s.label}</div>
                </div>
              ))}
            </div>

            <div className="glass rounded-2xl p-6">
              <p className="text-[14.5px] leading-relaxed text-ash">
                Based on {DEFAULT_PROFILE.cigsPerDay} a day at {formatMoney(DEFAULT_PROFILE.pricePerPack)} a
                pack — the average. Put your own numbers in and the whole app follows them.
              </p>
              <Link
                href="/onboarding"
                className="mt-4 inline-flex items-center gap-2 text-[14px] font-medium text-mint hover:gap-3 transition-all"
              >
                Use my numbers <span aria-hidden>→</span>
              </Link>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
