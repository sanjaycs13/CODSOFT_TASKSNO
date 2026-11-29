import Link from "next/link";
import { Logo } from "@/components/layout/logo";
import { landingNav } from "@/config/site";

export function Footer() {
  return (
    <footer className="bg-navy text-slate-300">
      <div className="container flex flex-col gap-8 py-12 md:flex-row md:items-start md:justify-between">
        <div className="max-w-xs">
          <Logo light />
          <p className="mt-3 text-sm text-slate-400">Smarter education management for institutions, teachers and students.</p>
        </div>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-8 gap-y-3 text-sm">
          {landingNav.map((l) => (
            <a key={l.href} href={l.href} className="hover:text-white">{l.label}</a>
          ))}
          <Link href="/login" className="hover:text-white">Login</Link>
        </nav>
      </div>
      <div className="border-t border-white/10 py-5 text-center text-xs text-slate-400">
        © {new Date().getFullYear()} EduManage. All rights reserved.
      </div>
    </footer>
  );
}
