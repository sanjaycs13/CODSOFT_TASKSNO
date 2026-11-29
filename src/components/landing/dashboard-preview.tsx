import { CalendarCheck, GraduationCap, LayoutDashboard, Users, Wallet } from "lucide-react";

/** Decorative, static illustration of the product UI (sample data, not real). */
export function DashboardPreview() {
  const bars = [38, 52, 46, 68, 62, 88];
  return (
    <div className="relative" role="img" aria-label="Illustration of the EduManage admin dashboard with sample data">
      <div className="absolute -inset-6 -z-10 rounded-[32px] bg-gradient-to-tr from-primary/20 via-accent to-transparent blur-2xl" aria-hidden />
      <div className="overflow-hidden rounded-2xl border bg-card shadow-lift">
        <div className="flex items-center gap-1.5 border-b bg-muted px-4 py-3" aria-hidden>
          <span className="h-2.5 w-2.5 rounded-full bg-destructive/70" />
          <span className="h-2.5 w-2.5 rounded-full bg-warning/80" />
          <span className="h-2.5 w-2.5 rounded-full bg-success/70" />
        </div>
        <div className="grid grid-cols-[64px_1fr] sm:grid-cols-[88px_1fr]" aria-hidden>
          <div className="flex flex-col items-center gap-4 bg-navy py-5 text-slate-300">
            <LayoutDashboard className="h-5 w-5 rounded bg-primary p-0.5 text-white" />
            <GraduationCap className="h-5 w-5" />
            <Users className="h-5 w-5" />
            <CalendarCheck className="h-5 w-5" />
            <Wallet className="h-5 w-5" />
          </div>
          <div className="space-y-3 p-4">
            <div className="grid grid-cols-3 gap-2.5">
              {[["Students", "1,248"], ["Attendance", "94%"], ["Pending fees", "$12.4k"]].map(([l, v]) => (
                <div key={l} className="rounded-xl border bg-background p-3">
                  <p className="text-[11px] text-muted-foreground">{l}</p>
                  <p className="text-lg font-bold">{v}</p>
                </div>
              ))}
            </div>
            <div className="rounded-xl border bg-background p-3">
              <p className="mb-2 text-[11px] text-muted-foreground">Student enrolment</p>
              <div className="flex h-28 items-end gap-2">
                {bars.map((h, i) => (
                  <div key={i} className="flex-1 rounded-t-md bg-primary" style={{ height: `${h}%`, opacity: 0.35 + i * 0.13 }} />
                ))}
              </div>
            </div>
            <div className="space-y-2">
              {["Aarav Shetty, 10-A", "Diya Rao, 10-A"].map((n) => (
                <div key={n} className="flex items-center justify-between rounded-lg border bg-background px-3 py-2 text-xs">
                  <span>{n}</span>
                  <span className="rounded-full bg-success/15 px-2 py-0.5 font-semibold text-success">Present</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      <p className="mt-2 text-center text-xs text-muted-foreground">Illustrative preview with sample data</p>
    </div>
  );
}
