"use client";

import Link from "next/link";
import Reveal from "@/components/ui/Reveal";

export default function CTA() {
  return (
    <section className="relative z-10 overflow-hidden border-t border-white/10 bg-ink px-5 py-28">
      <div
        className="pointer-events-none absolute left-1/2 top-1/2 size-[46rem] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-60 blur-3xl"
        style={{ background: "radial-gradient(circle, rgba(62,230,176,0.16), transparent 62%)" }}
        aria-hidden
      />
      <Reveal className="relative mx-auto max-w-3xl text-center">
        <p className="font-mono text-[12px] uppercase tracking-[0.22em] text-mint/80">One decision, then a lot of ordinary minutes</p>
        <h2 className="mt-5 text-balance text-[clamp(2.2rem,6vw,4rem)] font-semibold leading-[1.02] tracking-[-0.03em]">
          Twenty minutes from now, your heart rate is already lower.
        </h2>
        <p className="mx-auto mt-5 max-w-xl text-pretty text-[16px] leading-relaxed text-ash">
          You don’t need a plan, an account, or a Monday. You need a start time. Set it and
          the rest of this app has something to count.
        </p>
        <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link
            href="/onboarding"
            className="group relative w-full overflow-hidden rounded-full bg-mint px-8 py-4 text-[15.5px] font-semibold text-ink transition-transform hover:scale-[1.03] sm:w-auto"
          >
            <span className="relative z-10">Set my quit date</span>
            <span className="absolute inset-0 -translate-x-full bg-white/40 transition-transform duration-500 group-hover:translate-x-full" />
          </Link>
          <Link
            href="/journey"
            className="w-full rounded-full border border-white/15 bg-white/5 px-8 py-4 text-[15.5px] font-medium text-white/90 transition-colors hover:border-white/30 hover:bg-white/10 sm:w-auto"
          >
            Fly the timeline first
          </Link>
        </div>
        <p className="mt-6 font-mono text-[11.5px] text-ash/60">
          Takes about nine seconds. Stays on this device.
        </p>
      </Reveal>
    </section>
  );
}
