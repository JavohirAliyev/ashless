"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useMemo, useState } from "react";
import { computeStats, formatMoney } from "@/lib/health";
import { useStore, useTick } from "@/lib/store";
import Counter from "@/components/ui/Counter";
import Reveal from "@/components/ui/Reveal";

const CigaretteField = dynamic(() => import("@/components/three/CigaretteField"), { ssr: false });

const HORIZONS = [
  { id: "now", label: "So far", days: null as number | null },
  { id: "m1", label: "1 month", days: 30 },
  { id: "y1", label: "1 year", days: 365 },
  { id: "y5", label: "5 years", days: 365 * 5 },
  { id: "y10", label: "10 years", days: 365 * 10 },
];

const THINGS = [
  { name: "A decent coffee", price: 5, icon: "☕" },
  { name: "Cinema for two", price: 30, icon: "🎟" },
  { name: "A good dinner out", price: 80, icon: "🍽" },
  { name: "Running shoes", price: 140, icon: "👟" },
  { name: "A weekend away", price: 400, icon: "🧳" },
  { name: "A decent guitar", price: 700, icon: "🎸" },
  { name: "A laptop", price: 1400, icon: "💻" },
  { name: "A month's rent", price: 1600, icon: "🏠" },
  { name: "A used car", price: 6000, icon: "🚗" },
  { name: "A year of tuition", price: 12000, icon: "🎓" },
];

export default function Savings() {
  const { state, setProfile, hydrated } = useStore();
  const now = useTick(2000);
  const [horizon, setHorizon] = useState(HORIZONS[0]);

  const p = state.profile;
  const perCig = p.pricePerPack / Math.max(1, p.cigsPerPack);
  const live = useMemo(() => computeStats(p, now), [p, now]);

  const { money, cigs, days } = useMemo(() => {
    if (horizon.days === null) {
      if (!now) return { money: 0, cigs: 0, days: 0 };
      return { money: live.moneySaved, cigs: live.cigsAvoided, days: live.totalDays };
    }
    return {
      money: horizon.days * p.cigsPerDay * perCig,
      cigs: horizon.days * p.cigsPerDay,
      days: horizon.days,
    };
  }, [horizon, live, now, p.cigsPerDay, perCig]);

  const nextThing = THINGS.find((t) => t.price > money);
  const daysToNext = nextThing ? (nextThing.price - money) / (p.cigsPerDay * perCig) : 0;

  return (
    <div className="relative px-5 pb-24 pt-24">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[50vh] grid-fade" aria-hidden />

      <div className="relative mx-auto max-w-6xl">
        <Reveal>
          <p className="font-mono text-[12px] uppercase tracking-[0.22em] text-gold">The pile</p>
          <h1 className="mt-3 max-w-2xl text-balance text-[clamp(1.9rem,4.6vw,3rem)] font-semibold leading-[1.05] tracking-[-0.02em]">
            Every cigarette you didn’t buy, stacked up where you can see it.
          </h1>
          <p className="mt-4 max-w-xl text-[15.5px] leading-relaxed text-ash">
            The money is the easy part to explain and the hard part to feel. So here is the
            other version of the same number.
          </p>
        </Reveal>

        <div className="mt-10 flex flex-wrap gap-2">
          {HORIZONS.map((h) => (
            <button
              key={h.id}
              onClick={() => setHorizon(h)}
              className={`rounded-full border px-4 py-2 text-[13.5px] transition-colors ${
                horizon.id === h.id
                  ? "border-gold/50 bg-gold/15 text-gold"
                  : "border-white/12 text-ash hover:border-white/25 hover:text-white"
              }`}
            >
              {h.label}
            </button>
          ))}
        </div>

        <div className="mt-6 grid gap-4 lg:grid-cols-[1.2fr_1fr]">
          <Reveal className="glass relative overflow-hidden rounded-3xl">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_65%,rgba(255,200,87,0.10),transparent_62%)]" />
            <CigaretteField count={cigs} className="h-[420px] w-full" />
            <div className="absolute left-6 top-6">
              <div className="font-mono text-[11.5px] uppercase tracking-[0.18em] text-ash">cigarettes not smoked</div>
              <div className="mt-1 font-mono text-[clamp(2rem,5vw,2.8rem)] font-semibold tabular-nums text-white">
                <Counter value={Math.floor(cigs)} />
              </div>
            </div>
            <div className="absolute bottom-5 right-6 max-w-[46%] text-right font-mono text-[11px] leading-snug text-ash/70">
              rendered up to 1,800 — after that the pile is taller than the frame
            </div>
          </Reveal>

          <div className="flex flex-col gap-4">
            <Reveal delay={80} className="glass rounded-3xl p-7">
              <div className="font-mono text-[11.5px] uppercase tracking-[0.18em] text-ash">money kept</div>
              <div className="mt-2 font-mono text-[clamp(2.4rem,6vw,3.4rem)] font-semibold leading-none tabular-nums text-gold">
                <Counter value={money} prefix={p.currency} decimals={money > 1000 ? 0 : 2} />
              </div>
              <div className="mt-3 grid grid-cols-3 gap-3 border-t border-white/8 pt-4 text-center">
                {[
                  { l: "per day", v: p.cigsPerDay * perCig },
                  { l: "per month", v: p.cigsPerDay * perCig * 30.4 },
                  { l: "per year", v: p.cigsPerDay * perCig * 365 },
                ].map((x) => (
                  <div key={x.l}>
                    <div className="font-mono text-[15px] font-semibold tabular-nums text-white">
                      {formatMoney(x.v, p.currency)}
                    </div>
                    <div className="mt-0.5 text-[11.5px] text-ash">{x.l}</div>
                  </div>
                ))}
              </div>
              <div className="mt-4 text-[13px] text-ash">
                Over {Math.round(days).toLocaleString()} day{Math.round(days) === 1 ? "" : "s"}
                {horizon.days !== null && " at your current rate"}.
              </div>
            </Reveal>

            <Reveal delay={140} className="glass rounded-3xl p-7">
              <h2 className="text-[15px] font-semibold">Adjust the inputs</h2>
              <label className="mt-5 block">
                <div className="flex justify-between font-mono text-[11.5px] uppercase tracking-wider text-ash">
                  <span>per day</span>
                  <span className="text-white">{p.cigsPerDay}</span>
                </div>
                <input
                  type="range" min={1} max={60} value={p.cigsPerDay}
                  onChange={(e) => setProfile({ cigsPerDay: Number(e.target.value) })}
                  className="mt-2 h-1.5 w-full appearance-none rounded-full [&::-webkit-slider-thumb]:size-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-gold"
                  style={{ background: `linear-gradient(90deg,#ffc857 ${((p.cigsPerDay - 1) / 59) * 100}%, rgba(255,255,255,.1) ${((p.cigsPerDay - 1) / 59) * 100}%)` }}
                />
              </label>
              <label className="mt-5 block">
                <div className="flex justify-between font-mono text-[11.5px] uppercase tracking-wider text-ash">
                  <span>pack price</span>
                  <span className="text-white">{formatMoney(p.pricePerPack, p.currency)}</span>
                </div>
                <input
                  type="range" min={1} max={30} step={0.5} value={p.pricePerPack}
                  onChange={(e) => setProfile({ pricePerPack: Number(e.target.value) })}
                  className="mt-2 h-1.5 w-full appearance-none rounded-full [&::-webkit-slider-thumb]:size-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-gold"
                  style={{ background: `linear-gradient(90deg,#ffc857 ${((p.pricePerPack - 1) / 29) * 100}%, rgba(255,255,255,.1) ${((p.pricePerPack - 1) / 29) * 100}%)` }}
                />
              </label>
              <p className="mt-5 text-[12.5px] leading-relaxed text-ash">
                These are your real profile values — changing them here updates the dashboard too.
              </p>
            </Reveal>
          </div>
        </div>

        <Reveal className="mt-14">
          <h2 className="text-[clamp(1.4rem,3.2vw,2rem)] font-semibold tracking-[-0.02em]">
            What that buys instead
          </h2>
          <p className="mt-2 max-w-lg text-[14.5px] leading-relaxed text-ash">
            Unlocked items are already paid for by cigarettes you didn’t smoke.
          </p>
        </Reveal>

        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {THINGS.map((t, i) => {
            const unlocked = t.price <= money;
            const count = Math.floor(money / t.price);
            return (
              <Reveal key={t.name} delay={i * 40}>
                <div
                  className={`h-full rounded-2xl border p-5 transition-all duration-300 ${
                    unlocked
                      ? "border-gold/35 bg-gold/[0.07]"
                      : "border-white/8 bg-white/[0.015] opacity-55"
                  }`}
                >
                  <div className="text-2xl" aria-hidden>{t.icon}</div>
                  <div className={`mt-3 text-[14px] font-medium ${unlocked ? "text-white" : "text-ash"}`}>
                    {t.name}
                  </div>
                  <div className="mt-1 font-mono text-[12px] text-ash">{formatMoney(t.price, p.currency)}</div>
                  {unlocked && (
                    <div className="mt-3 inline-block rounded-full bg-gold/20 px-2.5 py-1 font-mono text-[11px] text-gold">
                      ×{count} covered
                    </div>
                  )}
                </div>
              </Reveal>
            );
          })}
        </div>

        {nextThing && hydrated && (
          <Reveal className="mt-8">
            <div className="glass flex flex-wrap items-center gap-4 rounded-3xl p-7">
              <div className="flex-1">
                <div className="font-mono text-[11.5px] uppercase tracking-[0.18em] text-ash">next unlock</div>
                <div className="mt-1.5 text-[17px] font-semibold text-white">
                  {nextThing.icon} {nextThing.name} — {formatMoney(nextThing.price - money, p.currency)} to go
                </div>
                <div className="mt-1 text-[13.5px] text-ash">
                  About {Math.ceil(daysToNext)} more day{Math.ceil(daysToNext) === 1 ? "" : "s"} of not
                  smoking at your rate.
                </div>
              </div>
              <Link
                href="/dashboard"
                className="rounded-full bg-gold px-6 py-3 text-[14.5px] font-semibold text-ink transition-transform hover:scale-[1.03]"
              >
                Watch it tick up
              </Link>
            </div>
          </Reveal>
        )}
      </div>
    </div>
  );
}
