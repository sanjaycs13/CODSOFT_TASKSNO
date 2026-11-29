import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Reveal } from "./reveal";

export function CtaSection() {
  return (
    <section className="container py-20 sm:py-24">
      <Reveal>
        <div className="rounded-3xl bg-gradient-to-br from-navy to-blue-900 px-6 py-14 text-center text-white sm:px-12">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Ready to simplify your institution?</h2>
          <p className="mx-auto mt-3 max-w-xl text-blue-100">Sign in to access your dashboard and start managing everything in one place.</p>
          <Button asChild variant="light" size="lg" className="mt-8">
            <Link href="/login">Get Started</Link>
          </Button>
        </div>
      </Reveal>
    </section>
  );
}
