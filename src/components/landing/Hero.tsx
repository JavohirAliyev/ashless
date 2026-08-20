"use client";

import Link from "next/link";
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

const HeroCanvas = dynamic(() => import("@/components/three/HeroCanvas"), { ssr: false });

const ROTATING = ["your lungs", "your wallet", "your mornings", "your breath", "your odds"];

export default function Hero() {
  const [i, setI] = useState(0);
  const [live, setLive] = useState(1247);

  useEffect(() => {
    const t = setInterval(() => setI((n) => (n + 1) % ROTATING.length), 2600);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    const t = setInterval(() => setLive((n) => n + Math.floor(Math.random() * 3)), 3200);
    return () => clearInterval(t);
  }, []);

  return (
    <section className="relative flex min-h-[100svh] items-center justify-center overflow-hidden px-5">
      <HeroCanvas />
      <div className="pointer-events-none absolute inset-0 z-[1] grid-fade" aria-hidden />
      {/* Scrim: keeps the headline readable where it crosses the particle form. */}
      <div
        className="pointer-events-none absolute inset-0 z-[2]"
        style={{ background: "radial-gradient(ellipse 46% 34% at 50% 50%, rgba(5,7,10,.78), rgba(5,7,10,.35) 55%, transparent 75%)" }}
        aria-hidden
      />
      <div className="absolute inset-x-0 bottom-0 z-[1] h-56 bg-gradient-to-t from-ink to-transparent" aria-hidden />

      <div className="relative z-10 mx-auto max-w-3xl pt-24 text-center">
        <div className="animate-rise mx-auto mb-7 inline-flex items-center gap-2.5 rounded-full border border-white/10 bg-white/5 px-3.5 py-1.5 text-[12.5px] text-ash backdrop-blur">
          <span className="relative flex size-2">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-mint opacity-70" />
            <span className="relative inline-flex size-2 rounded-full bg-mint" />
          </span>
          <span className="tabular-nums text-white/80">{live.toLocaleString()}</span> people smoke-free right now
        </div>

        <h1
          className="animate-rise text-balance text-[clamp(2.6rem,7.5vw,5rem)] font-semibold leading-[0.98] tracking-[-0.03em]"
          style={{ animationDelay: "80ms" }}
        >
          The smoke clears.
          <br />
          <span className="text-gradient">You get</span>{" "}
          <span className="relative inline-block align-top">
            <span className="text-gradient inline-block" key={i} style={{ animation: "rise .5s cubic-bezier(.2,.7,.2,1) both" }}>
              {ROTATING[i]}
            </span>
          </span>{" "}
          <span className="text-gradient">back.</span>
        </h1>

        <p
          className="animate-rise mx-auto mt-6 max-w-xl text-pretty text-[16.5px] leading-relaxed text-ash"
          style={{ animationDelay: "160ms" }}
        >
          Ashless turns quitting into something you can actually see. Watch the particles
          above reassemble into lungs — then watch your own do the same, hour by hour.
        </p>

        <div className="animate-rise mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row" style={{ animationDelay: "240ms" }}>
          <Link
            href="/onboarding"
            className="group relative w-full overflow-hidden rounded-full bg-mint px-7 py-3.5 text-[15px] font-semibold text-ink transition-transform hover:scale-[1.03] sm:w-auto"
          >
            <span className="relative z-10">Start my clock</span>
            <span className="absolute inset-0 -translate-x-full bg-white/40 transition-transform duration-500 group-hover:translate-x-full" />
          </Link>
          <Link
            href="/dashboard"
            className="w-full rounded-full border border-white/15 bg-white/5 px-7 py-3.5 text-[15px] font-medium text-white/90 backdrop-blur transition-colors hover:border-white/30 hover:bg-white/10 sm:w-auto"
          >
            See a live demo
          </Link>
        </div>

        <div className="animate-rise mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-[12.5px] text-ash/80" style={{ animationDelay: "320ms" }}>
          <span>No account</span>
          <span className="size-1 rounded-full bg-ash/40" />
          <span>Nothing leaves your device</span>
          <span className="size-1 rounded-full bg-ash/40" />
          <span>Free, forever</span>
        </div>
      </div>

      <div className="absolute bottom-7 left-1/2 z-10 -translate-x-1/2 text-[11px] uppercase tracking-[0.25em] text-ash/50">
        <div className="flex flex-col items-center gap-2">
          scroll
          <span className="h-8 w-px bg-gradient-to-b from-ash/60 to-transparent" />
        </div>
      </div>
    </section>
  );
}
