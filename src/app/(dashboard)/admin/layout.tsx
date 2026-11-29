import { AppShell } from "@/components/layout/app-shell";
import { requirePageRole } from "@/lib/auth-guards";
import { fmtDate } from "@/lib/format";
import { prisma } from "@/lib/prisma";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requirePageRole("ADMIN");
  const latest = await prisma.announcement.findMany({ orderBy: { publishedAt: "desc" }, take: 5, select: { id: true, title: true, publishedAt: true } });

  return (
    <AppShell
      role="ADMIN"
      user={{ name: user.name, email: user.email }}
      notifications={latest.map((a) => ({ id: a.id, title: a.title, date: fmtDate(a.publishedAt) }))}
      searchPath="/admin/students"
      searchPlaceholder="Search students"
      announcementsHref="/admin/announcements"
      settingsHref="/admin/settings"
    >
      {children}
    </AppShell>
  );
}
