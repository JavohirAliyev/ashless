"use client";

import Link from "next/link";
import { useState } from "react";
import Reveal from "@/components/ui/Reveal";

const QS = [
  {
    q: "What happens if I slip and smoke one?",
    a: "You press reset and the clock starts again — no lecture, no lost badges, no streak shaming. Most people who quit for good did it after several attempts. A slip is data about a trigger, not a verdict on you.",
  },
  {
    q: "Where does my data go?",
    a: "Nowhere. Everything — your quit date, cravings you logged, quiz score — lives in your browser's local storage on this device. There is no account, no server, and no analytics on your health data. Clearing your browser data clears the app.",
  },
  {
    q: "Are the recovery timings real?",
    a: "They follow the cessation timeline published by major health bodies and repeated across quit-smoking programmes. They describe population averages, not a promise about your specific body, and the recovery percentage on the dashboard is a smooth model fitted to those checkpoints rather than a clinical measurement.",
  },
  {
    q: "Does this replace patches, gum or medication?",
    a: "No. Nicotine replacement and prescribed medication roughly double your chances, and a quitline or clinician adds more on top. Ashless is the motivational layer that sits alongside them — the part that makes the invisible progress visible at 2am.",
  },
  {
    q: "Why 3D? Isn't that a gimmick?",
    a: "Quitting fails in the gap between an abstract benefit and an immediate urge. A number that says 'lung function +12%' does nothing at that moment. Watching dark particles turn bright, and dragging a slider that skips you forward a year, puts the payoff in the same sensory register as the craving.",
  },
  {
    q: "Does it work on my phone?",
    a: "Yes. The particle scenes scale their resolution down on smaller devices, and every interaction is built for touch — the craving timer is a press-and-hold precisely because that is what a phone is good at.",
  },
];

export default function FAQ() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section className="relative z-10 border-t border-white/10 bg-ink px-5 py-24">
      <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-[0.8fr_1.2fr]">
        <Reveal>
          <p className="text-[12px] uppercase tracking-[0.22em] text-mint/80">Questions</p>
          <h2 className="mt-3 text-balance text-[clamp(1.9rem,4.4vw,3rem)] font-semibold leading-[1.05] tracking-[-0.02em]">
            The honest answers.
          </h2>
          <p className="mt-4 max-w-sm text-[15px] leading-relaxed text-ash">
            Including the ones where the answer is “this app can’t do that, but here’s what can.”
          </p>
        </Reveal>

        <Reveal delay={100}>
          <div className="divide-y divide-white/10 border-y border-white/10">
            {QS.map((item, i) => {
              const isOpen = open === i;
              return (
                <div key={item.q}>
                  <button
                    onClick={() => setOpen(isOpen ? null : i)}
                    className="flex w-full items-center gap-4 py-5 text-left"
                    aria-expanded={isOpen}
                  >
                    <span className={`flex-1 text-[16px] font-medium transition-colors ${isOpen ? "text-mint" : "text-white/90"}`}>
                      {item.q}
                    </span>
                    <span
                      className={`grid size-6 shrink-0 place-items-center rounded-full border border-white/15 transition-transform duration-300 ${isOpen ? "rotate-45 border-mint/50 text-mint" : "text-ash"}`}
                      aria-hidden
                    >
                      <svg viewBox="0 0 24 24" className="size-3" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
                        <path d="M12 5v14M5 12h14" />
                      </svg>
                    </span>
                  </button>
                  <div
                    className="grid transition-all duration-300 ease-out"
                    style={{ gridTemplateRows: isOpen ? "1fr" : "0fr", opacity: isOpen ? 1 : 0 }}
                  >
                    <div className="overflow-hidden">
                      <p className="pb-6 pr-10 text-[14.5px] leading-relaxed text-ash">{item.a}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <p className="mt-6 text-[13.5px] text-ash">
            Still deciding?{" "}
            <Link href="/quiz" className="text-mint hover:underline">
              Take the two-minute dependence quiz
            </Link>{" "}
            — it tells you what kind of quit you’re actually facing.
          </p>
        </Reveal>
      </div>
    </section>
  );
}
