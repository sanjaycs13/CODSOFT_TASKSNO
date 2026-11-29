import type { Metadata } from "next";
import { CalendarCheck } from "lucide-react";
import { saveAttendanceAction } from "@/actions/attendance";
import { AttendanceGrid } from "@/components/admin/attendance-grid";
import { DataTable } from "@/components/admin/data-table";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { classOptions } from "@/lib/admin-resources";
import { requirePageRole } from "@/lib/auth-guards";
import { first, fmtDate, isISODate, parseISODate, todayISO } from "@/lib/format";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Attendance" };

export default async function AdminAttendancePage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requirePageRole("ADMIN");
  const sp = await searchParams;
  const classId = first(sp.classId) ?? "";
  const dateParam = first(sp.date);
  const date = isISODate(dateParam) ? dateParam : todayISO();
  const classes = await classOptions();

  let grid: React.ReactNode = <Card className="p-8 text-center text-sm text-muted-foreground">Select a class and date to mark or review attendance.</Card>;
  let summary: React.ReactNode = null;

  if (classId) {
    const day = parseISODate(date);
    const [enrollments, existing, history, totals] = await Promise.all([
      prisma.enrollment.findMany({ where: { classId }, orderBy: { student: { studentCode: "asc" } }, select: { student: { select: { id: true, studentCode: true, user: { select: { name: true } } } } } }),
      prisma.attendance.findMany({ where: { classId, date: day }, select: { studentId: true, status: true } }),
      prisma.attendance.groupBy({ by: ["date", "status"], where: { classId }, _count: { _all: true }, orderBy: { date: "desc" }, take: 60 }),
      prisma.attendance.groupBy({ by: ["studentId", "status"], where: { classId }, _count: { _all: true } }),
    ]);
    const statusOf = new Map(existing.map((e) => [e.studentId, e.status]));
    const students = enrollments.map((e) => ({ id: e.student.id, name: e.student.user.name, code: e.student.studentCode, status: statusOf.get(e.student.id) ?? null }));

    grid = students.length === 0
      ? <Card className="p-8 text-center text-sm text-muted-foreground">No students are enrolled in this class.</Card>
      : <AttendanceGrid key={`${classId}-${date}`} students={students} action={saveAttendanceAction.bind(null, classId, date)} />;

    const days = new Map<string, { PRESENT: number; ABSENT: number; LEAVE: number }>();
    for (const h of history) {
      const k = fmtDate(h.date);
      const e = days.get(k) ?? { PRESENT: 0, ABSENT: 0, LEAVE: 0 };
      e[h.status] += h._count._all;
      days.set(k, e);
    }
    const per = new Map<string, { present: number; total: number }>();
    for (const t of totals) {
      const e = per.get(t.studentId) ?? { present: 0, total: 0 };
      e.total += t._count._all;
      if (t.status === "PRESENT") e.present += t._count._all;
      per.set(t.studentId, e);
    }

    summary = (
      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <div>
          <h2 className="mb-3 font-semibold">Attendance history</h2>
          <DataTable columns={["Date", "Present", "Absent", "Leave"]} emptyIcon={CalendarCheck} emptyTitle="No history yet"
            rows={[...days.entries()].slice(0, 10).map(([d, v]) => ({ id: d, cells: [d, String(v.PRESENT), String(v.ABSENT), String(v.LEAVE)] }))} />
        </div>
        <div>
          <h2 className="mb-3 font-semibold">Attendance percentage</h2>
          <DataTable columns={["Student", "Present / total", "Percentage"]} emptyTitle="No records yet"
            rows={students.map((s) => {
              const p = per.get(s.id);
              return { id: s.id, cells: [s.name, p ? `${p.present} / ${p.total}` : "-", p ? `${Math.round((p.present / p.total) * 100)}%` : "-"] };
            })} />
        </div>
      </div>
    );
  }

  return (
    <>
      <PageHeader title="Attendance" description="Mark daily attendance, edit past records and review history." breadcrumbs={[{ label: "Admin", href: "/admin/dashboard" }, { label: "Attendance" }]} />
      <form method="get" action="/admin/attendance" className="mb-6 flex flex-wrap items-end gap-3">
        <div className="space-y-2">
          <label htmlFor="classId" className="text-sm font-medium">Class</label>
          <select id="classId" name="classId" defaultValue={classId} className="flex h-11 min-w-[220px] rounded-[10px] border border-input bg-card px-3 text-sm shadow-sm">
            <option value="">Select class...</option>
            {classes.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
          </select>
        </div>
        <div className="space-y-2">
          <label htmlFor="date" className="text-sm font-medium">Date</label>
          <input id="date" name="date" type="date" max={todayISO()} defaultValue={date} className="flex h-11 rounded-[10px] border border-input bg-card px-3 text-sm shadow-sm" />
        </div>
        <Button type="submit" variant="outline">Load</Button>
      </form>
      {grid}
      {summary}
    </>
  );
}
