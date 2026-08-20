"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useMemo, useState } from "react";
import { MILESTONES, computeStats, formatMoney, humanize } from "@/lib/health";
import { useStore, useTick } from "@/lib/store";
import Counter from "@/components/ui/Counter";
import Reveal from "@/components/ui/Reveal";

const LungHealth = dynamic(() => import("@/components/three/LungHealth"), { ssr: false });

const BADGE_META: Record<string, { label: string; icon: string }> = {
  "first-step": { label: "Set the date", icon: "◆" },
  "first-breath": { label: "First breath session", icon: "◍" },
  "deep-diver": { label: "Five breath sessions", icon: "◉" },
  "craving-slayer": { label: "Rode one out", icon: "▲" },
  "five-down": { label: "Five cravings survived", icon: "★" },
  "know-thyself": { label: "Took the quiz", icon: "✦" },
};

function Digit({ value, label }: { value: number; label: string }) {
  return (
    <div className="flex flex-col items-center">
      <span className="font-mono text-[clamp(2.2rem,7vw,3.6rem)] font-semibold leading-none tabular-nums text-white">
        {String(value).padStart(2, "0")}
      </span>
      <span className="mt-2 font-mono text-[10.5px] uppercase tracking-[0.2em] text-ash">{label}</span>
    </div>
  );
}

export default function Dashboard() {
  const { state, hydrated, reset, setProfile } = useStore();
  const now = useTick(1000);
  const [editing, setEditing] = useState(false);
  const stats = useMemo(() => computeStats(state.profile, now), [state.profile, now]);
  const cur = state.profile.currency;

  if (!hydrated) {
    return (
      <div className="grid min-h-[70svh] place-items-center">
        <div className="font-mono text-[13px] text-ash">reading your clock…</div>
      </div>
    );
  }

  const name = state.profile.name?.trim();

  return (
    <div className="relative px-5 pb-24 pt-24">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[50vh] grid-fade" aria-hidden />

      <div className="relative mx-auto max-w-6xl">
        <Reveal>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono text-[12px] uppercase tracking-[0.22em] text-mint/80">
                {state.onboarded ? "Your clock" : "Demo clock — not yours yet"}
              </p>
              <h1 className="mt-2 text-[clamp(1.8rem,4vw,2.6rem)] font-semibold tracking-[-0.02em]">
                {name ? `${name}, you're doing it.` : "You're doing it."}
              </h1>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setEditing((e) => !e)}
                className="rounded-full border border-white/12 px-4 py-2 text-[13px] text-ash transition-colors hover:text-white"
              >
                {editing ? "Done" : "Edit numbers"}
              </button>
              <Link
                href="/craving"
                className="rounded-full border border-ember/40 bg-ember/10 px-4 py-2 text-[13px] font-medium text-ember transition-colors hover:bg-ember/20"
              >
                I want one right now
              </Link>
            </div>
          </div>
        </Reveal>

        {editing && (
          <Reveal className="mt-6">
            <div className="glass grid gap-4 rounded-2xl p-6 sm:grid-cols-4">
              <label className="block">
                <span className="font-mono text-[11px] uppercase tracking-wider text-ash">Quit date</span>
                <input
                  type="datetime-local"
                  value={new Date(new Date(state.profile.quitDate).getTime() - new Date().getTimezoneOffset() * 60000)
                    .toISOString()
                    .slice(0, 16)}
                  onChange={(e) => e.target.value && setProfile({ quitDate: new Date(e.target.value).toISOString() })}
                  className="mt-2 w-full rounded-lg border border-white/12 bg-white/5 px-3 py-2.5 text-[14px] outline-none [color-scheme:dark] focus:border-mint/60"
                />
              </label>
              <label className="block">
                <span className="font-mono text-[11px] uppercase tracking-wider text-ash">Per day</span>
                <input
                  type="number" min={1}
                  value={state.profile.cigsPerDay}
                  onChange={(e) => setProfile({ cigsPerDay: Math.max(1, Number(e.target.value)) })}
                  className="mt-2 w-full rounded-lg border border-white/12 bg-white/5 px-3 py-2.5 text-[14px] outline-none focus:border-mint/60"
                />
              </label>
              <label className="block">
                <span className="font-mono text-[11px] uppercase tracking-wider text-ash">Pack price</span>
                <input
                  type="number" min={0} step={0.5}
                  value={state.profile.pricePerPack}
                  onChange={(e) => setProfile({ pricePerPack: Math.max(0, Number(e.target.value)) })}
                  className="mt-2 w-full rounded-lg border border-white/12 bg-white/5 px-3 py-2.5 text-[14px] outline-none focus:border-mint/60"
                />
              </label>
              <div className="flex items-end">
                <button
                  onClick={() => { if (confirm("Reset the clock to right now and clear your logs?")) reset(); }}
                  className="w-full rounded-lg border border-ember/30 px-3 py-2.5 text-[13px] text-ember/90 transition-colors hover:bg-ember/10"
                >
                  I slipped — restart
                </button>
              </div>
            </div>
          </Reveal>
        )}

        <div className="mt-8 grid gap-4 lg:grid-cols-[1.15fr_1fr]">
          <Reveal className="glass flex flex-col justify-between rounded-3xl p-7">
            <div>
              <span className="font-mono text-[11.5px] uppercase tracking-[0.2em] text-ash">smoke-free for</span>
              <div className="mt-6 flex items-start justify-between gap-2 px-1">
                <Digit value={stats.days} label="days" />
                <span className="pt-1 font-mono text-[clamp(1.6rem,5vw,2.6rem)] text-ash/30">:</span>
                <Digit value={stats.hours} label="hrs" />
                <span className="pt-1 font-mono text-[clamp(1.6rem,5vw,2.6rem)] text-ash/30">:</span>
                <Digit value={stats.minutes} label="min" />
                <span className="pt-1 font-mono text-[clamp(1.6rem,5vw,2.6rem)] text-ash/30">:</span>
                <Digit value={stats.seconds} label="sec" />
              </div>
            </div>

            {stats.nextMilestone ? (
              <div className="mt-8">
                <div className="flex items-baseline justify-between text-[13px]">
                  <span className="text-ash">
                    Next: <span className="text-white">{stats.nextMilestone.title}</span> at{" "}
                    {stats.nextMilestone.label}
                  </span>
                  <span className="font-mono tabular-nums text-mint">
                    {Math.round(stats.milestoneProgress * 100)}%
                  </span>
                </div>
                <div className="mt-2.5 h-2 overflow-hidden rounded-full bg-white/8">
                  <div
                    className="shimmer h-full rounded-full bg-gradient-to-r from-mint-deep to-mint transition-[width] duration-700"
                    style={{ width: `${stats.milestoneProgress * 100}%` }}
                  />
                </div>
              </div>
            ) : (
              <p className="mt-8 text-[14px] text-mint">
                Every published milestone passed. Statistically, you’re a non-smoker.
              </p>
            )}
          </Reveal>

          <Reveal delay={80} className="glass relative overflow-hidden rounded-3xl">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,rgba(62,230,176,0.10),transparent_65%)]" />
            <LungHealth health={stats.healthScore} className="h-[320px] w-full" />
            <div className="absolute left-6 top-6">
              <div className="font-mono text-[11.5px] uppercase tracking-[0.2em] text-ash">tissue recovered</div>
              <div className="mt-1 font-mono text-[30px] font-semibold tabular-nums text-mint">
                <Counter value={stats.healthScore * 100} decimals={1} suffix="%" />
              </div>
            </div>
            <div className="absolute bottom-5 right-6 text-right font-mono text-[11px] text-ash/70">
              modelled from the cessation timeline
            </div>
          </Reveal>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: "money kept", node: <Counter value={stats.moneySaved} prefix={cur} decimals={2} />, sub: `${formatMoney(stats.moneyPerYear, cur)} a year` },
            { label: "not smoked", node: <Counter value={Math.floor(stats.cigsAvoided)} />, sub: `${(stats.cigsAvoided / state.profile.cigsPerPack).toFixed(1)} packs` },
            { label: "life reclaimed", node: <Counter value={stats.lifeMinutes / 60} decimals={1} suffix="h" />, sub: "at ~11 min per cigarette" },
            { label: "tar avoided", node: <Counter value={stats.tarAvoided / 1000} decimals={2} suffix="g" />, sub: "never entered your lungs" },
          ].map((s, i) => (
            <Reveal key={s.label} delay={i * 60}>
              <div className="glass h-full rounded-2xl p-5">
                <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-ash">{s.label}</div>
                <div className="mt-2 font-mono text-[26px] font-semibold tabular-nums text-white">{s.node}</div>
                <div className="mt-1.5 text-[12.5px] text-ash/80">{s.sub}</div>
              </div>
            </Reveal>
          ))}
        </div>

        <div className="mt-4 grid gap-4 lg:grid-cols-[1.4fr_1fr]">
          <Reveal className="glass rounded-3xl p-7">
            <div className="flex items-baseline justify-between">
              <h2 className="text-[17px] font-semibold tracking-tight">Recovery checklist</h2>
              <span className="font-mono text-[12px] text-ash">
                {stats.reached.size} / {MILESTONES.length}
              </span>
            </div>
            <ul className="mt-5 space-y-1">
              {MILESTONES.map((m) => {
                const done = stats.reached.has(m.id);
                const isNext = stats.nextMilestone?.id === m.id;
                return (
                  <li
                    key={m.id}
                    className={`flex items-center gap-3.5 rounded-xl px-3 py-2.5 transition-colors ${
                      isNext ? "bg-mint/[0.07] ring-1 ring-mint/20" : "hover:bg-white/[0.03]"
                    }`}
                  >
                    <span
                      className={`grid size-6 shrink-0 place-items-center rounded-full text-[11px] ${
                        done ? "bg-mint text-ink" : "border border-white/15 text-ash/50"
                      }`}
                    >
                      {done ? "✓" : ""}
                    </span>
                    <span className={`flex-1 text-[14px] ${done ? "text-white" : "text-ash"}`}>{m.title}</span>
                    <span className="font-mono text-[11.5px] text-ash/70">{m.label}</span>
                  </li>
                );
              })}
            </ul>
            <Link href="/journey" className="mt-5 inline-flex items-center gap-2 text-[13.5px] font-medium text-mint transition-all hover:gap-3">
              Fly through them in 3D <span aria-hidden>→</span>
            </Link>
          </Reveal>

          <div className="flex flex-col gap-4">
            <Reveal delay={80} className="glass rounded-3xl p-7">
              <h2 className="text-[17px] font-semibold tracking-tight">Badges</h2>
              <div className="mt-4 flex flex-wrap gap-2">
                {Object.entries(BADGE_META).map(([id, b]) => {
                  const earned = state.badges.includes(id);
                  return (
                    <span
                      key={id}
                      className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-[12.5px] transition-colors ${
                        earned ? "border-mint/40 bg-mint/10 text-mint" : "border-white/10 text-ash/40"
                      }`}
                    >
                      <span aria-hidden>{b.icon}</span> {b.label}
                    </span>
                  );
                })}
              </div>
              <p className="mt-4 text-[13px] leading-relaxed text-ash">
                {state.badges.length === 0
                  ? "Nothing yet. Take a breath session or ride out a craving and they start filling in."
                  : `${state.badges.length} earned. Each one is a moment you chose differently.`}
              </p>
            </Reveal>

            <Reveal delay={140} className="glass rounded-3xl p-7">
              <h2 className="text-[17px] font-semibold tracking-tight">Cravings logged</h2>
              {state.cravings.length === 0 ? (
                <p className="mt-3 text-[13.5px] leading-relaxed text-ash">
                  No entries. When one hits, open the SOS timer — logging the trigger is how
                  you learn which ones are yours.
                </p>
              ) : (
                <>
                  <div className="mt-4 flex items-end gap-1.5">
                    {state.cravings.slice(0, 16).reverse().map((c, i) => (
                      <div
                        key={i}
                        title={`${c.trigger} · ${c.intensity}/10`}
                        className={`w-full rounded-t ${c.survived ? "bg-mint/70" : "bg-ember/60"}`}
                        style={{ height: `${8 + c.intensity * 5}px` }}
                      />
                    ))}
                  </div>
                  <p className="mt-4 text-[13px] text-ash">
                    <span className="text-mint">{state.cravings.filter((c) => c.survived).length}</span> ridden
                    out of {state.cravings.length}. Most common trigger:{" "}
                    <span className="text-white">
                      {Object.entries(
                        state.cravings.reduce<Record<string, number>>((a, c) => {
                          a[c.trigger] = (a[c.trigger] ?? 0) + 1;
                          return a;
                        }, {}),
                      ).sort((a, b) => b[1] - a[1])[0]?.[0] ?? "—"}
                    </span>
                    .
                  </p>
                </>
              )}
              <Link href="/craving" className="mt-4 inline-flex items-center gap-2 text-[13.5px] font-medium text-ember transition-all hover:gap-3">
                Open SOS <span aria-hidden>→</span>
              </Link>
            </Reveal>
          </div>
        </div>

        <Reveal className="mt-4">
          <div className="glass flex flex-wrap items-center gap-4 rounded-3xl p-7">
            <div className="flex-1">
              <h2 className="text-[17px] font-semibold tracking-tight">
                {stats.totalDays < 1
                  ? "Day one is the steepest. Get through tonight."
                  : stats.totalDays < 4
                    ? "You're inside the peak. Nicotine clears at 72 hours."
                    : stats.totalDays < 30
                      ? "Past the chemical part. Now it's the habits."
                      : "This is who you are now. Keep the receipts."}
              </h2>
              <p className="mt-2 max-w-2xl text-[14px] leading-relaxed text-ash">
                {humanize(stats.totalDays * 24)} in. You have {state.breathSessions} breathing
                session{state.breathSessions === 1 ? "" : "s"} on the board. Four minutes of box
                breathing is the cheapest intervention available to you right now.
              </p>
            </div>
            <Link
              href="/breathe"
              className="rounded-full bg-mint px-6 py-3 text-[14.5px] font-semibold text-ink transition-transform hover:scale-[1.03]"
            >
              Breathe for four minutes
            </Link>
          </div>
        </Reveal>
      </div>
    </div>
  );
}
