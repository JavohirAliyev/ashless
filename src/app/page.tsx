import Hero from "@/components/landing/Hero";
import TimeMachine from "@/components/landing/TimeMachine";
import Features from "@/components/landing/Features";
import CravingDemo from "@/components/landing/CravingDemo";
import Social from "@/components/landing/Social";
import FAQ from "@/components/landing/FAQ";
import CTA from "@/components/landing/CTA";

export default function Home() {
  return (
    <>
      <Hero />
      <TimeMachine />
      <Features />
      <CravingDemo />
      <Social />
      <FAQ />
      <CTA />
    </>
  );
}
