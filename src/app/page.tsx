import { About } from "@/components/landing/about";
import { Contact } from "@/components/landing/contact";
import { CtaSection } from "@/components/landing/cta-section";
import { Features } from "@/components/landing/features";
import { Footer } from "@/components/landing/footer";
import { Hero } from "@/components/landing/hero";
import { Navbar } from "@/components/landing/navbar";
import { Showcase } from "@/components/landing/showcase";
import { Stats } from "@/components/landing/stats";
import { WhyChoose } from "@/components/landing/why-choose";

export default function LandingPage() {
  return (
    <div className="min-h-screen">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground">
        Skip to content
      </a>
      <Navbar />
      <main id="main">
        <Hero />
        <Stats />
        <Features />
        <Showcase />
        <About />
        <WhyChoose />
        <CtaSection />
        <Contact />
      </main>
      <Footer />
    </div>
  );
}
