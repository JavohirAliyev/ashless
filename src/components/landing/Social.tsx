"use client";

import Reveal from "@/components/ui/Reveal";

const TICKER = [
  "20 minutes · pulse normalises",
  "8 hours · carbon monoxide halves",
  "24 hours · heart attack risk starts falling",
  "48 hours · taste and smell return",
  "72 hours · airways relax",
  "2 weeks · circulation up 30%",
  "1 month · cilia regrow",
  "3 months · lung function climbs",
  "1 year · coronary risk halved",
  "10 years · lung cancer risk halved",
];

const VOICES = [
  {
    quote:
      "I kept the tab open on my second monitor for the first week. Watching the seconds count up was the only thing that made day three survivable.",
    name: "Marta",
    meta: "18 years, 20 a day",
  },
  {
    quote:
      "The craving graph did something no lecture ever managed. Once I actually believed it would end on its own, I stopped bargaining with it.",
    name: "Devin",
    meta: "9 months smoke-free",
  },
  {
    quote:
      "The pile of cigarettes I hadn't smoked hit harder than the money. Four hundred and change, sitting there in a heap.",
    name: "Priya",
    meta: "quit on a Tuesday, no plan",
  },
  {
    quote:
      "I relapsed at week two and the reset button didn't shame me. It just started counting again. That mattered more than I expected.",
    name: "Tom",
    meta: "third attempt, this one stuck",
  },
  {
    quote:
      "Box breathing with the orb is now a habit at 3pm whether I want a cigarette or not. Turns out I just needed a reason to stop for a minute.",
    name: "Aisha",
    meta: "6 weeks",
  },
  {
    quote:
      "My daughter scrolls the journey page with me every Sunday to see which node lit up. That is worth more than any streak counter.",
    name: "Ben",
    meta: "1 year, 3 days",
  },
];

const NUMBERS = [
  { v: "1.3B", l: "people who still smoke worldwide" },
  { v: "~7M", l: "deaths a year attributed to tobacco" },
  { v: "3–5min", l: "how long a craving actually lasts" },
  { v: "2×", l: "odds when support is added to willpower" },
];

export default function Social() {
  return (
    <section className="relative z-10 border-t border-white/10 bg-ink py-24">
      <div className="mb-16 overflow-hidden border-y border-white/10 bg-white/[0.02] py-3.5">
        <div className="animate-marquee flex w-max gap-8 whitespace-nowrap font-mono text-[12.5px] text-ash/80">
          {[...TICKER, ...TICKER].map((t, i) => (
            <span key={i} className="flex items-center gap-8">
              {t}
              <span className="size-1 rounded-full bg-mint/60" />
            </span>
          ))}
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-5">
        <Reveal>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {NUMBERS.map((n, i) => (
              <div key={n.l} className="border-l border-white/10 pl-5" style={{ transitionDelay: `${i * 60}ms` }}>
                <div className="font-mono text-[clamp(1.7rem,3.6vw,2.4rem)] font-semibold tracking-tight text-white">
                  {n.v}
                </div>
                <div className="mt-1.5 text-[13px] leading-snug text-ash">{n.l}</div>
              </div>
            ))}
          </div>
        </Reveal>

        <Reveal className="mt-20">
          <p className="text-[12px] uppercase tracking-[0.22em] text-mint/80">From the other side</p>
          <h2 className="mt-3 max-w-2xl text-balance text-[clamp(1.9rem,4.4vw,3rem)] font-semibold leading-[1.05] tracking-[-0.02em]">
            Everyone who quit was, at some point, someone who couldn’t.
          </h2>
        </Reveal>

        <div className="mt-10 columns-1 gap-4 sm:columns-2 lg:columns-3">
          {VOICES.map((v, i) => (
            <Reveal key={v.name} delay={i * 60} className="mb-4 break-inside-avoid">
              <figure className="glass rounded-2xl p-6">
                <blockquote className="text-[14.5px] leading-relaxed text-white/85">“{v.quote}”</blockquote>
                <figcaption className="mt-4 flex items-center gap-3">
                  <span className="grid size-8 place-items-center rounded-full bg-gradient-to-br from-mint/70 to-cyan/70 text-[12px] font-semibold text-ink">
                    {v.name[0]}
                  </span>
                  <span>
                    <span className="block text-[13.5px] font-medium text-white">{v.name}</span>
                    <span className="block font-mono text-[11.5px] text-ash">{v.meta}</span>
                  </span>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>

        <p className="mt-8 text-center font-mono text-[11.5px] text-ash/50">
          Composite accounts written for this demo, not real testimonials.
        </p>
      </div>
    </section>
  );
}
