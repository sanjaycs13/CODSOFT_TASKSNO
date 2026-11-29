import { Logo } from "@/components/layout/logo";

/** Left branding panel of the login page (decorative, sample data). */
export function AuthShowcase() {
  const bars = [45, 70, 55, 90, 75];
  return (
    <div className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-navy to-blue-900 p-12 text-white lg:flex">
      <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-primary/25 blur-3xl" aria-hidden />
      <div className="pointer-events-none absolute -bottom-32 -left-20 h-72 w-72 rounded-full bg-blue-400/10 blur-3xl" aria-hidden />

      <Logo light className="relative" />

      <div className="relative">
        <h1 className="max-w-md text-4xl font-bold leading-[1.15] tracking-tight">Welcome back to your campus command centre.</h1>
        <p className="mt-4 max-w-md text-base leading-relaxed text-blue-100">Attendance, exams, results and fees, all in one place.</p>

        <div className="mt-10 max-w-md rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur" role="img" aria-label="Illustration of dashboard statistics with sample data">
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl bg-white/10 p-3">
              <p className="text-[11px] text-blue-100">Attendance</p>
              <p className="text-xl font-bold">94%</p>
            </div>
            <div className="rounded-xl bg-white/10 p-3">
              <p className="text-[11px] text-blue-100">Average score</p>
              <p className="text-xl font-bold">81%</p>
            </div>
          </div>
          <div className="mt-4 flex h-20 items-end gap-2" aria-hidden>
            {bars.map((h, i) => (
              <div key={i} className={i === 3 ? "flex-1 rounded-t bg-white" : "flex-1 rounded-t bg-blue-300"} style={{ height: `${h}%` }} />
            ))}
          </div>
        </div>
      </div>

      <p className="relative text-xs text-blue-200">Illustrative sample data</p>
    </div>
  );
}
