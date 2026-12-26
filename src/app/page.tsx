import { Footer } from "@/components/footer/Footer";
import { GrowingUp } from "@/components/growing/GrowingUp";
import { Hero } from "@/components/hero/Hero";
import { HideAndSeek } from "@/components/hiding/HideAndSeek";
import { Incidents } from "@/components/incidents/Incidents";
import { Maker } from "@/components/maker/Maker";
import { RealOnes } from "@/components/real/RealOnes";

export default function Home() {
  return (
    <>
      <Hero />
      <main>
        <Incidents />
        <HideAndSeek />
        <GrowingUp />
        <Maker />
        <RealOnes />
      </main>
      <Footer />
    </>
  );
}
