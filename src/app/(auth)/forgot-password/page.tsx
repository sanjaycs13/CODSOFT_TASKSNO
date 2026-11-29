import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, KeyRound } from "lucide-react";
import { Logo } from "@/components/layout/logo";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export const metadata: Metadata = { title: "Forgot password" };

export default function ForgotPasswordPage() {
  return (
    <main className="flex min-h-screen flex-col">
      <div className="flex items-center justify-between p-4 sm:p-6">
        <Logo />
        <ThemeToggle />
      </div>
      <div className="flex flex-1 items-center justify-center px-6 pb-16">
        <Card className="w-full max-w-md p-8 text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-accent text-accent-foreground">
            <KeyRound className="h-6 w-6" aria-hidden />
          </span>
          <h1 className="mt-4 text-2xl font-bold tracking-tight">Forgot your password?</h1>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Password reset by email is not set up yet. Please contact your institution administrator and they will reset your password for you.
          </p>
          <Button asChild variant="outline" className="mt-6">
            <Link href="/login">
              <ArrowLeft /> Back to login
            </Link>
          </Button>
        </Card>
      </div>
    </main>
  );
}
