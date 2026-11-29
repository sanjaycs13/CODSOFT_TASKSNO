import { DashboardShell } from "@/components/layout/dashboard-shell";
import { requirePageRole } from "@/lib/auth-guards";

export default async function StudentLayout({ children }: { children: React.ReactNode }) {
  const user = await requirePageRole("STUDENT");
  return (
    <DashboardShell user={user} roleLabel="Student">
      {children}
    </DashboardShell>
  );
}
