"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const LINKS = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/journey", label: "Journey" },
  { href: "/breathe", label: "Breathe" },
  { href: "/craving", label: "SOS" },
  { href: "/savings", label: "Savings" },
  { href: "/quiz", label: "Quiz" },
];

export default function Nav() {
  const path = usePathname();
  const [solid, setSolid] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const h = () => setSolid(window.scrollY > 24);
    // Deferred so the first paint isn't a second synchronous render.
    const id = requestAnimationFrame(h);
    window.addEventListener("scroll", h, { passive: true });
    return () => {
      cancelAnimationFrame(id);
      window.removeEventListener("scroll", h);
    };
  }, []);

  // Close the mobile menu whenever the route changes.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reacting to navigation
    setOpen(false);
  }, [path]);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        solid ? "border-b border-white/10 bg-[#05070a]/80 backdrop-blur-xl" : "border-b border-transparent"
      }`}
    >
      <nav className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-5">
        <Link href="/" className="group flex shrink-0 items-center gap-2.5">
          <span className="relative grid size-8 place-items-center rounded-lg bg-gradient-to-br from-mint to-cyan text-ink">
            <svg viewBox="0 0 24 24" className="size-4" fill="currentColor" aria-hidden>
              <path d="M12 2c.6 3.2-1.2 4.6-2.6 5.9C7.7 9.4 6 10.9 6 14a6 6 0 0 0 12 0c0-2.3-1-3.6-2-5-.4 1-1 1.7-1.8 2.2.3-3.6-1.4-6.6-2.2-9.2Z" />
            </svg>
          </span>
          <span className="text-[15px] font-semibold tracking-tight">Ashless</span>
        </Link>

        <div className="ml-auto hidden items-center gap-1 lg:flex">
          {LINKS.map((l) => {
            const active = path === l.href;
            return (
              <Link
                key={l.href}
                href={l.href}
                className={`relative rounded-full px-3.5 py-1.5 text-[13.5px] transition-colors ${
                  active ? "text-ink" : "text-ash hover:text-white"
                }`}
              >
                {active && <span className="absolute inset-0 rounded-full bg-mint" />}
                <span className="relative">{l.label}</span>
              </Link>
            );
          })}
        </div>

        <Link
          href="/onboarding"
          className="ml-auto hidden shrink-0 rounded-full border border-mint/30 bg-mint/10 px-4 py-1.5 text-[13.5px] font-medium text-mint transition-colors hover:bg-mint/20 lg:ml-2 lg:block"
        >
          Set quit date
        </Link>

        <button
          onClick={() => setOpen((o) => !o)}
          className="ml-auto grid size-9 place-items-center rounded-lg border border-white/10 lg:hidden"
          aria-label="Menu"
          aria-expanded={open}
        >
          <span className="space-y-1">
            <span className={`block h-px w-4 bg-white transition-transform ${open ? "translate-y-[3px] rotate-45" : ""}`} />
            <span className={`block h-px w-4 bg-white transition-transform ${open ? "-translate-y-[3px] -rotate-45" : ""}`} />
          </span>
        </button>
      </nav>

      {open && (
        <div className="border-t border-white/10 bg-[#05070a]/95 px-5 py-3 lg:hidden">
          {[...LINKS, { href: "/onboarding", label: "Set quit date" }].map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="block rounded-lg px-3 py-2.5 text-sm text-ash hover:bg-white/5 hover:text-white"
            >
              {l.label}
            </Link>
          ))}
        </div>
      )}
    </header>
  );
}
