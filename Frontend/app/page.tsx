import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import HowItWorks from "@/components/HowITWorks";
import Features from "@/components/Features";
import TrustSection from "@/components/TrustSection";



export default function Home() {
  return (
    <main className="min-h-screen bg-white">
      <Navbar />
      <Hero />
      <HowItWorks />
      <Features />
      <TrustSection />
    </main>
  );
}