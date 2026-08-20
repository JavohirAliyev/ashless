"use client";

import Link from "next/link";
import { useState } from "react";
import { useStore } from "@/lib/store";

type Q = { q: string; note?: string; options: { label: string; score: number }[] };

/** Six items modelled on the Fagerström Test for Nicotine Dependence. */
const QUESTIONS: Q[] = [
  {
    q: "How soon after waking do you have your first cigarette?",
    note: "The single strongest predictor of physical dependence.",
    options: [
      { label: "Within 5 minutes", score: 3 },
      { label: "6 to 30 minutes", score: 2 },
      { label: "31 to 60 minutes", score: 1 },
      { label: "After an hour", score: 0 },
    ],
  },
  {
    q: "Do you find it hard not to smoke where it's forbidden?",
    note: "Cinemas, hospitals, long flights.",
    options: [
      { label: "Yes, genuinely hard", score: 1 },
      { label: "No, it's fine", score: 0 },
    ],
  },
  {
    q: "Which cigarette would you hate most to give up?",
    options: [
      { label: "The first one of the morning", score: 1 },
      { label: "Any of the others", score: 0 },
    ],
  },
  {
    q: "How many cigarettes a day?",
    options: [
      { label: "31 or more", score: 3 },
      { label: "21 to 30", score: 2 },
      { label: "11 to 20", score: 1 },
      { label: "10 or fewer", score: 0 },
    ],
  },
  {
    q: "Do you smoke more frequently in the first hours after waking?",
    options: [
      { label: "Yes", score: 1 },
      { label: "No", score: 0 },
    ],
  },
  {
    q: "Do you smoke even when ill enough to be in bed most of the day?",
    options: [
      { label: "Yes", score: 1 },
      { label: "No", score: 0 },
    ],
  },
];

const MAX = QUESTIONS.reduce((a, q) => a + Math.max(...q.options.map((o) => o.score)), 0);

function verdict(score: number) {
  if (score <= 2)
    return {
      band: "Low dependence",
      color: "#3ee6b0",
      lead: "Your body isn't heavily hooked. This is mostly habit and cue.",
      plan: [
        "Pick a quit date inside the next seven days — waiting doesn't make this easier.",
        "Map your three strongest cues (coffee, car, phone calls) and pre-decide what replaces the cigarette in each.",
        "You likely won't need nicotine replacement, but there's no prize for refusing it.",
        "Use the craving timer the first few times so you learn the urge really does expire.",
      ],
    };
  if (score <= 5)
    return {
      band: "Moderate dependence",
      color: "#ffc857",
      lead: "There's a real physical component here alongside the routine.",
      plan: [
        "Plan for a genuinely rough 72 hours. That's nicotine clearing, and it ends.",
        "Nicotine replacement — patch plus a fast-acting form for breakthrough cravings — meaningfully raises your odds.",
        "Change the morning routine wholesale, not just the cigarette. The first one of the day is load-bearing.",
        "Log every craving for two weeks so the triggers stop feeling random.",
      ],
    };
  return {
    band: "High dependence",
    color: "#ff6b3d",
    lead: "You're managing a substantial physical dependence. That is not a character flaw, and willpower alone is a bad bet.",
    plan: [
      "Talk to a clinician or a quitline before your quit date. Prescribed medication roughly doubles your chances at this level.",
      "Combination nicotine replacement — patch plus gum, lozenge or spray — is the evidence-backed baseline.",
      "Expect withdrawal to be physical: irritability, sleep disruption, real difficulty concentrating for one to two weeks.",
      "Set the quit date at least a few days out and use them to remove every cigarette, lighter and ashtray from your spaces.",
      "Use the SOS timer aggressively. High dependence means more cravings, not longer ones.",
    ],
  };
}

export default function Quiz() {
  const { setQuizScore, state } = useStore();
  const [answers, setAnswers] = useState<(number | null)[]>(QUESTIONS.map(() => null));
  const [i, setI] = useState(0);
  const [done, setDone] = useState(false);

  const score = answers.reduce<number>((a, v) => a + (v ?? 0), 0);
  const v = verdict(score);
  const progress = (answers.filter((a) => a !== null).length / QUESTIONS.length) * 100;

  const pick = (s: number) => {
    const next = [...answers];
    next[i] = s;
    setAnswers(next);
    setTimeout(() => {
      if (i < QUESTIONS.length - 1) setI(i + 1);
      else {
        const total = next.reduce<number>((a, x) => a + (x ?? 0), 0);
        setQuizScore(total);
        setDone(true);
      }
    }, 220);
  };

  return (
    <div className="relative min-h-[100svh] px-5 pb-24 pt-24">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[50vh] grid-fade" aria-hidden />

      <div className="relative mx-auto max-w-2xl">
        {!done ? (
          <>
            <div className="text-center">
              <p className="font-mono text-[12px] uppercase tracking-[0.22em] text-cyan">Dependence check</p>
              <h1 className="mt-3 text-balance text-[clamp(1.8rem,4.4vw,2.6rem)] font-semibold tracking-[-0.02em]">
                Six questions. No wrong answers, only useful ones.
              </h1>
            </div>

            <div className="mt-8 h-1 overflow-hidden rounded-full bg-white/10">
              <div className="h-full rounded-full bg-cyan transition-[width] duration-500" style={{ width: `${progress}%` }} />
            </div>

            <div key={i} className="animate-rise glass mt-6 rounded-3xl p-7 sm:p-8">
              <div className="font-mono text-[11.5px] uppercase tracking-[0.18em] text-ash">
                Question {i + 1} of {QUESTIONS.length}
              </div>
              <h2 className="mt-3 text-[21px] font-semibold leading-snug tracking-[-0.01em]">
                {QUESTIONS[i].q}
              </h2>
              {QUESTIONS[i].note && (
                <p className="mt-2 text-[13.5px] leading-relaxed text-ash">{QUESTIONS[i].note}</p>
              )}

              <div className="mt-6 space-y-2.5">
                {QUESTIONS[i].options.map((o) => {
                  const selected = answers[i] === o.score;
                  return (
                    <button
                      key={o.label}
                      onClick={() => pick(o.score)}
                      className={`flex w-full items-center gap-3.5 rounded-xl border px-4 py-3.5 text-left text-[15px] transition-all ${
                        selected
                          ? "border-cyan/60 bg-cyan/10 text-white"
                          : "border-white/10 text-white/85 hover:border-white/25 hover:bg-white/[0.04]"
                      }`}
                    >
                      <span
                        className={`grid size-5 shrink-0 place-items-center rounded-full border text-[10px] ${
                          selected ? "border-cyan bg-cyan text-ink" : "border-white/25"
                        }`}
                      >
                        {selected ? "✓" : ""}
                      </span>
                      {o.label}
                    </button>
                  );
                })}
              </div>

              {i > 0 && (
                <button
                  onClick={() => setI(i - 1)}
                  className="mt-6 text-[13.5px] text-ash transition-colors hover:text-white"
                >
                  ← Previous
                </button>
              )}
            </div>

            <p className="mt-5 text-center font-mono text-[11.5px] leading-relaxed text-ash/60">
              Adapted from the Fagerström Test for Nicotine Dependence. Screening, not diagnosis.
            </p>
          </>
        ) : (
          <div className="animate-rise">
            <div className="text-center">
              <p className="font-mono text-[12px] uppercase tracking-[0.22em] text-ash">Your result</p>
              <div className="mt-5 flex items-end justify-center gap-2">
                <span className="font-mono text-[clamp(3.5rem,12vw,5.5rem)] font-semibold leading-none" style={{ color: v.color }}>
                  {score}
                </span>
                <span className="pb-3 font-mono text-[20px] text-ash">/ {MAX}</span>
              </div>
              <div
                className="mt-4 inline-block rounded-full border px-4 py-1.5 text-[13.5px] font-medium"
                style={{ borderColor: `${v.color}55`, background: `${v.color}14`, color: v.color }}
              >
                {v.band}
              </div>
              <p className="mx-auto mt-5 max-w-lg text-[16px] leading-relaxed text-white/85">{v.lead}</p>
            </div>

            <div className="glass mt-9 rounded-3xl p-7">
              <h2 className="text-[17px] font-semibold tracking-tight">A plan sized for that score</h2>
              <ol className="mt-5 space-y-4">
                {v.plan.map((step, n) => (
                  <li key={n} className="flex gap-4">
                    <span
                      className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full font-mono text-[11.5px]"
                      style={{ background: `${v.color}1f`, color: v.color }}
                    >
                      {n + 1}
                    </span>
                    <span className="text-[14.5px] leading-relaxed text-ash">{step}</span>
                  </li>
                ))}
              </ol>
            </div>

            <div className="mt-6 rounded-2xl border border-white/10 p-6">
              <h3 className="text-[14px] font-semibold">One caveat worth reading</h3>
              <p className="mt-2 text-[13.5px] leading-relaxed text-ash">
                This score describes physical dependence only. It says nothing about whether you
                can quit — people at the top of this scale quit every day. What it does tell you
                is how much support to line up before you start, and a high score is a reason to
                bring in a clinician rather than a reason to postpone.
              </p>
            </div>

            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <button
                onClick={() => { setAnswers(QUESTIONS.map(() => null)); setI(0); setDone(false); }}
                className="rounded-full border border-white/15 px-6 py-3 text-[14.5px] text-white/90 hover:bg-white/5"
              >
                Retake it
              </button>
              <Link
                href={state.onboarded ? "/dashboard" : "/onboarding"}
                className="rounded-full bg-mint px-6 py-3 text-[14.5px] font-semibold text-ink transition-transform hover:scale-[1.03]"
              >
                {state.onboarded ? "Back to my dashboard" : "Set my quit date"}
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
