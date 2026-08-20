"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { useStore } from "@/lib/store";
import { DEFAULT_PROFILE, formatMoney, type Profile } from "@/lib/health";
import Counter from "@/components/ui/Counter";

const CURRENCIES = ["$", "€", "£", "₺", "₹", "¥"];

function toLocalInput(iso: string) {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

const STEPS = ["You", "The moment", "The habit", "The money"] as const;

export default function Onboarding() {
  const router = useRouter();
  const { state, completeOnboarding, hydrated } = useStore();
  const [step, setStep] = useState(0);
  const [draft, setDraft] = useState<Profile>(state.profile ?? DEFAULT_PROFILE);
  const [initialised, setInitialised] = useState(false);

  if (hydrated && !initialised) {
    setDraft(state.profile);
    setInitialised(true);
  }

  const yearly = useMemo(
    () => (draft.cigsPerDay * 365 * draft.pricePerPack) / Math.max(1, draft.cigsPerPack),
    [draft],
  );

  const set = (p: Partial<Profile>) => setDraft((d) => ({ ...d, ...p }));
  const next = () => (step < STEPS.length - 1 ? setStep(step + 1) : finish());
  const finish = () => {
    completeOnboarding(draft);
    router.push("/dashboard");
  };

  return (
    <div className="relative min-h-[100svh] px-5 pb-24 pt-28">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[60vh] grid-fade" aria-hidden />
      <div
        className="pointer-events-none absolute left-1/2 top-24 size-[36rem] -translate-x-1/2 rounded-full blur-3xl"
        style={{ background: "radial-gradient(circle, rgba(62,230,176,0.12), transparent 65%)" }}
        aria-hidden
      />

      <div className="relative mx-auto max-w-xl">
        <div className="flex items-center gap-2">
          {STEPS.map((s, i) => (
            <div key={s} className="flex flex-1 flex-col gap-2">
              <div className={`h-1 rounded-full transition-colors duration-500 ${i <= step ? "bg-mint" : "bg-white/10"}`} />
              <span className={`font-mono text-[10.5px] uppercase tracking-wider transition-colors ${i <= step ? "text-mint" : "text-ash/50"}`}>
                {s}
              </span>
            </div>
          ))}
        </div>

        <div className="glass mt-8 rounded-3xl p-7 sm:p-9">
          {step === 0 && (
            <div className="animate-rise">
              <h1 className="text-[26px] font-semibold leading-tight tracking-tight">
                First — what should the app call you?
              </h1>
              <p className="mt-3 text-[14.5px] leading-relaxed text-ash">
                Optional, and it never leaves this browser. It just makes the 3am dashboard
                feel less like a spreadsheet.
              </p>
              <input
                autoFocus
                value={draft.name ?? ""}
                onChange={(e) => set({ name: e.target.value })}
                onKeyDown={(e) => e.key === "Enter" && next()}
                placeholder="Your name"
                className="mt-7 w-full rounded-xl border border-white/12 bg-white/5 px-4 py-3.5 text-[16px] outline-none transition-colors placeholder:text-ash/50 focus:border-mint/60"
              />
            </div>
          )}

          {step === 1 && (
            <div className="animate-rise">
              <h1 className="text-[26px] font-semibold leading-tight tracking-tight">
                When was the last one?
              </h1>
              <p className="mt-3 text-[14.5px] leading-relaxed text-ash">
                Already stopped? Backdate it and claim the hours you’ve earned. Still holding
                one? Set it for the moment you put it out.
              </p>
              <input
                type="datetime-local"
                value={toLocalInput(draft.quitDate)}
                max={toLocalInput(new Date().toISOString())}
                onChange={(e) => {
                  const v = e.target.value ? new Date(e.target.value) : new Date();
                  set({ quitDate: v.toISOString() });
                }}
                className="mt-7 w-full rounded-xl border border-white/12 bg-white/5 px-4 py-3.5 text-[16px] outline-none [color-scheme:dark] focus:border-mint/60"
              />
              <div className="mt-4 flex flex-wrap gap-2">
                {[
                  { l: "Right now", h: 0 },
                  { l: "This morning", h: new Date().getHours() },
                  { l: "Yesterday", h: 24 },
                  { l: "A week ago", h: 24 * 7 },
                  { l: "A month ago", h: 24 * 30 },
                ].map((q) => (
                  <button
                    key={q.l}
                    onClick={() => set({ quitDate: new Date(Date.now() - q.h * 3.6e6).toISOString() })}
                    className="rounded-full border border-white/12 px-3.5 py-1.5 text-[13px] text-ash transition-colors hover:border-mint/40 hover:text-mint"
                  >
                    {q.l}
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="animate-rise">
              <h1 className="text-[26px] font-semibold leading-tight tracking-tight">
                How many a day, honestly?
              </h1>
              <p className="mt-3 text-[14.5px] leading-relaxed text-ash">
                Round up rather than down. Every number in the app is built off this one, and
                undercounting only cheats you out of credit.
              </p>
              <div className="mt-8 text-center">
                <span className="font-mono text-[56px] font-semibold leading-none tabular-nums text-mint">
                  {draft.cigsPerDay}
                </span>
                <span className="ml-2 text-[14px] text-ash">a day</span>
              </div>
              <input
                type="range"
                min={1}
                max={60}
                value={draft.cigsPerDay}
                onChange={(e) => set({ cigsPerDay: Number(e.target.value) })}
                className="mt-6 h-1.5 w-full appearance-none rounded-full accent-mint [&::-webkit-slider-thumb]:size-5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-mint [&::-webkit-slider-thumb]:shadow-[0_0_0_6px_rgba(62,230,176,0.18)]"
                style={{
                  background: `linear-gradient(90deg,#3ee6b0 ${((draft.cigsPerDay - 1) / 59) * 100}%, rgba(255,255,255,.1) ${((draft.cigsPerDay - 1) / 59) * 100}%)`,
                }}
              />
              <div className="mt-2 flex justify-between font-mono text-[11px] text-ash/60">
                <span>1</span><span>a pack</span><span>60</span>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="animate-rise">
              <h1 className="text-[26px] font-semibold leading-tight tracking-tight">
                What does a pack cost you?
              </h1>
              <p className="mt-3 text-[14.5px] leading-relaxed text-ash">
                This is the number that turns abstinence into a running total you can spend.
              </p>

              <div className="mt-7 grid gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="font-mono text-[11.5px] uppercase tracking-wider text-ash">Price per pack</span>
                  <div className="mt-2 flex items-center rounded-xl border border-white/12 bg-white/5 px-3 focus-within:border-mint/60">
                    <select
                      value={draft.currency}
                      onChange={(e) => set({ currency: e.target.value })}
                      className="bg-transparent py-3.5 text-[16px] text-mint outline-none"
                    >
                      {CURRENCIES.map((c) => (
                        <option key={c} value={c} className="bg-ink-2">{c}</option>
                      ))}
                    </select>
                    <input
                      type="number"
                      min={0}
                      step={0.5}
                      value={draft.pricePerPack}
                      onChange={(e) => set({ pricePerPack: Math.max(0, Number(e.target.value)) })}
                      className="w-full bg-transparent py-3.5 text-[16px] outline-none"
                    />
                  </div>
                </label>

                <label className="block">
                  <span className="font-mono text-[11.5px] uppercase tracking-wider text-ash">Cigarettes per pack</span>
                  <input
                    type="number"
                    min={1}
                    value={draft.cigsPerPack}
                    onChange={(e) => set({ cigsPerPack: Math.max(1, Number(e.target.value)) })}
                    className="mt-2 w-full rounded-xl border border-white/12 bg-white/5 px-4 py-3.5 text-[16px] outline-none focus:border-mint/60"
                  />
                </label>
              </div>

              <div className="mt-6 rounded-2xl border border-mint/25 bg-mint/[0.07] p-5 text-center">
                <div className="font-mono text-[11.5px] uppercase tracking-wider text-mint/80">
                  what you were spending a year
                </div>
                <div className="mt-1.5 font-mono text-[34px] font-semibold tabular-nums text-mint">
                  <Counter value={yearly} prefix={draft.currency} decimals={0} />
                </div>
                <div className="mt-1 text-[13px] text-ash">
                  {formatMoney(yearly / 12, draft.currency)} a month, back in your pocket
                </div>
              </div>
            </div>
          )}

          <div className="mt-9 flex items-center gap-3">
            {step > 0 && (
              <button
                onClick={() => setStep(step - 1)}
                className="rounded-full border border-white/12 px-5 py-2.5 text-[14px] text-ash transition-colors hover:text-white"
              >
                Back
              </button>
            )}
            <button
              onClick={next}
              className="ml-auto rounded-full bg-mint px-6 py-2.5 text-[14.5px] font-semibold text-ink transition-transform hover:scale-[1.03]"
            >
              {step === STEPS.length - 1 ? "Start the clock" : "Continue"}
            </button>
          </div>
        </div>

        <p className="mt-5 text-center font-mono text-[11.5px] text-ash/60">
          Stored in this browser only. Change any of it later from the dashboard.
        </p>
      </div>
    </div>
  );
}
