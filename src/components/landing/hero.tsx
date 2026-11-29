import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DashboardPreview } from "./dashboard-preview";
import { Reveal } from "./reveal";

export function Hero() {
  return (
    <section id="home" className="relative overflow-hidden border-b bg-gradient-to-b from-accent/60 to-background">
      <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-primary/10 blur-3xl" aria-hidden />
      <div className="container grid items-center gap-14 py-16 sm:py-20 lg:grid-cols-2 lg:py-28">
        <Reveal>
          <span className="inline-flex items-center rounded-full border bg-card px-3.5 py-1 text-xs font-semibold text-accent-foreground shadow-sm">
            Education Management Platform
          </span>
          <h1 className="mt-5 text-4xl font-bold leading-[1.1] tracking-tight sm:text-5xl">
            Smarter Education Management.{" "}
            <span className="text-primary">Better Student Outcomes.</span>
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted-foreground">
            Manage students, teachers, attendance, examinations and academic records from one intelligent platform.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button asChild size="lg"><Link href="/login">Get Started <ArrowRight /></Link></Button>
            <Button asChild size="lg" variant="outline"><a href="#features">Explore Features</a></Button>
          </div>
        </Reveal>
        <Reveal delay={0.1}>
          <DashboardPreview />
        </Reveal>
      </div>
    </section>
  );
}
