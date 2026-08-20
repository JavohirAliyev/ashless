import Link from "next/link";

export default function Footer() {
  return (
    <footer className="relative z-10 border-t border-white/10 bg-[#05070a]/70 px-5 py-12 backdrop-blur">
      <div className="mx-auto grid max-w-7xl gap-8 md:grid-cols-4">
        <div>
          <div className="text-sm font-semibold">Ashless</div>
          <p className="mt-2 max-w-xs text-[13px] leading-relaxed text-ash">
            A companion for the first day, the hard hour, and the year after.
          </p>
        </div>
        <div>
          <div className="text-[13px] font-medium text-white/80">App</div>
          <ul className="mt-3 space-y-2 text-[13px] text-ash">
            <li><Link href="/dashboard" className="hover:text-mint">Dashboard</Link></li>
            <li><Link href="/journey" className="hover:text-mint">Recovery journey</Link></li>
            <li><Link href="/breathe" className="hover:text-mint">Breathing room</Link></li>
            <li><Link href="/craving" className="hover:text-mint">Craving SOS</Link></li>
          </ul>
        </div>
        <div>
          <div className="text-[13px] font-medium text-white/80">Tools</div>
          <ul className="mt-3 space-y-2 text-[13px] text-ash">
            <li><Link href="/savings" className="hover:text-mint">Savings calculator</Link></li>
            <li><Link href="/quiz" className="hover:text-mint">Dependence quiz</Link></li>
            <li><Link href="/onboarding" className="hover:text-mint">Set quit date</Link></li>
          </ul>
        </div>
        <div>
          <div className="text-[13px] font-medium text-white/80">Real help</div>
          <p className="mt-3 text-[13px] leading-relaxed text-ash">
            Ashless is a motivational tool, not medical advice. Quitlines, counselling and
            clinician-prescribed therapy roughly double your odds. Use them alongside this.
          </p>
        </div>
      </div>
      <div className="mx-auto mt-10 flex max-w-7xl flex-col gap-2 border-t border-white/10 pt-6 text-[12px] text-ash/70 sm:flex-row sm:items-center sm:justify-between">
        <span>Ashless. A demo project, built with Next.js and three.js.</span>
        <span>Recovery timings follow widely published cessation timelines.</span>
      </div>
    </footer>
  );
}
