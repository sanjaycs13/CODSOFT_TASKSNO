import { DashboardShell } from "@/components/layout/dashboard-shell";
import { requirePageRole } from "@/lib/auth-guards";

export default async function TeacherLayout({ children }: { children: React.ReactNode }) {
  const user = await requirePageRole("TEACHER");
  return (
    <DashboardShell user={user} roleLabel="Teacher">
      {children}
    </DashboardShell>
  );
}
