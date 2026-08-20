"use client";

import Link from "next/link";
import Reveal from "@/components/ui/Reveal";

const FEATURES = [
  {
    href: "/dashboard",
    tag: "Dashboard",
    title: "A clock that never resets",
    body: "Days, hours, minutes and seconds since your last cigarette, plus money saved and life reclaimed, ticking in real time next to a 3D model of your own recovery.",
    accent: "from-mint/25",
    icon: (
      <path d="M12 7v5l3 2M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
    ),
  },
  {
    href: "/journey",
    tag: "Journey",
    title: "Fly through your own timeline",
    body: "Thirteen recovery milestones laid out along a path in 3D space. Scroll and the camera flies forward. The nodes you have already passed are lit.",
    accent: "from-cyan/25",
    icon: <path d="M3 12h4l3 8 4-16 3 8h4" />,
  },
  {
    href: "/breathe",
    tag: "Breathe",
    title: "Box breathing, made visible",
    body: "A living orb inhales with you for four counts, holds, and empties. Four cycles is usually enough to drop the edge off a craving.",
    accent: "from-mint/25",
    icon: <circle cx="12" cy="12" r="8" />,
  },
  {
    href: "/craving",
    tag: "Craving SOS",
    title: "Three minutes, held for you",
    body: "A craving crests and falls in three to five minutes whether you smoke or not. Press and hold. The timer proves it, then logs what triggered it.",
    accent: "from-ember/25",
    icon: <path d="M12 3v18M5 10c3 0 3 4 7 4s4-4 7-4" />,
  },
  {
    href: "/savings",
    tag: "Savings",
    title: "Every cigarette you didn't buy",
    body: "Rendered as an actual pile, one instance per cigarette, growing as you watch. Then translated into the things you could buy instead.",
    accent: "from-gold/25",
    icon: <path d="M3 7h18v10H3zM3 11h18M7 15h3" />,
  },
  {
    href: "/quiz",
    tag: "Quiz",
    title: "Know what you're up against",
    body: "A six-question dependence check based on the standard Fagerström test, scored instantly into a plan sized for how hooked you actually are.",
    accent: "from-cyan/25",
    icon: <path d="M9 9a3 3 0 1 1 4 2.8c-.7.3-1 .9-1 1.7M12 17h.01" />,
  },
];

export default function Features() {
  return (
    <section className="relative z-10 border-t border-white/10 bg-ink px-5 py-24">
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <p className="text-[12px] uppercase tracking-[0.22em] text-mint/80">Six rooms</p>
          <h2 className="mt-3 max-w-2xl text-balance text-[clamp(1.9rem,4.4vw,3rem)] font-semibold leading-[1.05] tracking-[-0.02em]">
            Not an app you check. An app you use at the exact moment it’s hard.
          </h2>
        </Reveal>

        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f, i) => (
            <Reveal key={f.href} delay={i * 70}>
              <Link
                href={f.href}
                className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-white/[0.025] p-6 transition-all duration-300 hover:-translate-y-1 hover:border-white/20 hover:bg-white/[0.05]"
              >
                <div
                  className={`pointer-events-none absolute -right-16 -top-16 size-40 rounded-full bg-gradient-to-br ${f.accent} to-transparent opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-100`}
                />
                <div className="relative flex items-center gap-3">
                  <span className="grid size-9 place-items-center rounded-xl border border-white/10 bg-white/5 text-mint">
                    <svg viewBox="0 0 24 24" className="size-4.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                      {f.icon}
                    </svg>
                  </span>
                  <span className="font-mono text-[11.5px] uppercase tracking-[0.16em] text-ash">{f.tag}</span>
                </div>
                <h3 className="relative mt-5 text-[17.5px] font-semibold leading-snug tracking-[-0.01em] text-white">
                  {f.title}
                </h3>
                <p className="relative mt-2.5 flex-1 text-[14px] leading-relaxed text-ash">{f.body}</p>
                <span className="relative mt-5 inline-flex items-center gap-1.5 text-[13.5px] font-medium text-mint transition-all group-hover:gap-3">
                  Open <span aria-hidden>→</span>
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
