import type { Metadata } from "next";
import Link from "next/link";
import { SimpleBarChart, SimplePieChart } from "@/components/charts/simple-charts";
import { DataTable } from "@/components/admin/data-table";
import { PageHeader } from "@/components/shared/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { classOptions } from "@/lib/admin-resources";
import { requirePageRole } from "@/lib/auth-guards";
import { classLabel, dateParam, first, fmtDate, toNumber } from "@/lib/format";
import { percentage } from "@/lib/grades";
import { prisma } from "@/lib/prisma";
import { formatCurrency } from "@/lib/utils";

export const metadata: Metadata = { title: "Reports" };

export default async function ReportsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requirePageRole("ADMIN");
  const sp = await searchParams;
  const classId = first(sp.classId) ?? "";
  const from = dateParam(sp.from);
  const to = dateParam(sp.to);
  const range = { gte: from, lte: to };
  const classes = await classOptions();
  const classFilter = classId ? { id: classId } : {};

  const [perClass, admissions, attendanceRows, results, structures, pendingFees, classList] = await Promise.all([
    prisma.class.findMany({ where: classFilter, orderBy: [{ name: "asc" }, { section: "asc" }], select: { name: true, section: true, _count: { select: { enrollments: true } } } }),
    prisma.student.findMany({ where: { admissionDate: range, ...(classId ? { enrollments: { some: { classId } } } : {}) }, select: { admissionDate: true } }),
    prisma.attendance.groupBy({ by: ["classId", "status"], where: { date: range, ...(classId ? { classId } : {}) }, _count: { _all: true } }),
    prisma.examResult.findMany({
      where: { examination: { examDate: range, ...(classId ? { classSubject: { classId } } : {}) } }, take: 3000,
      select: { marksObtained: true, examination: { select: { id: true, name: true, maxMarks: true, classSubject: { select: { class: { select: { name: true, section: true } }, subject: { select: { name: true } } } } } } },
    }),
    prisma.feeStructure.findMany({
      select: { name: true, fees: { where: classId ? { student: { enrollments: { some: { classId } } } } : {}, select: { amount: true, payments: { where: { paidAt: range }, select: { amount: true } } } } },
    }),
    prisma.fee.findMany({
      where: { status: { in: ["PENDING", "PARTIAL"] }, ...(classId ? { student: { enrollments: { some: { classId } } } } : {}) }, take: 10, orderBy: { dueDate: "asc" },
      select: { id: true, amount: true, dueDate: true, status: true, student: { select: { studentCode: true, user: { select: { name: true } } } }, feeStructure: { select: { name: true } }, payments: { select: { amount: true } } },
    }),
    prisma.class.findMany({ select: { id: true, name: true, section: true } }),
  ]);

  // Enrolment charts
  const enrolment = perClass.map((c) => ({ name: classLabel(c), students: c._count.enrollments }));
  const byMonth = new Map<string, number>();
  for (const a of admissions) byMonth.set(a.admissionDate.toISOString().slice(0, 7), (byMonth.get(a.admissionDate.toISOString().slice(0, 7)) ?? 0) + 1);
  const admissionsData = [...byMonth.entries()].sort().map(([m, n]) => ({ name: m, admissions: n }));

  // Attendance % per class
  const labelOf = new Map(classList.map((c) => [c.id, classLabel(c)]));
  const att = new Map<string, { present: number; total: number }>();
  for (const r of attendanceRows) {
    const e = att.get(r.classId) ?? { present: 0, total: 0 };
    e.total += r._count._all;
    if (r.status === "PRESENT") e.present += r._count._all;
    att.set(r.classId, e);
  }
  const attendanceData = [...att.entries()].map(([id, v]) => ({ name: labelOf.get(id) ?? "Class", percent: Math.round((v.present / v.total) * 100) }));

  // Exam performance: average percentage per exam
  const exams = new Map<string, { label: string; sum: number; n: number }>();
  for (const r of results) {
    const ex = r.examination;
    const e = exams.get(ex.id) ?? { label: `${classLabel(ex.classSubject.class)} ${ex.classSubject.subject.name}`, sum: 0, n: 0 };
    e.sum += percentage(toNumber(r.marksObtained), ex.maxMarks);
    e.n += 1;
    exams.set(ex.id, e);
  }
  const examData = [...exams.values()].map((e) => ({ name: e.label, average: Math.round((e.sum / e.n) * 10) / 10 })).slice(0, 12);

  // Fee collection
  const feeData = structures.map((s) => ({
    name: s.name,
    billed: s.fees.reduce((sum, f) => sum + toNumber(f.amount), 0),
    collected: s.fees.reduce((sum, f) => sum + f.payments.reduce((x, p) => x + toNumber(p.amount), 0), 0),
  })).filter((s) => s.billed > 0);
  const totalBilled = feeData.reduce((s, f) => s + f.billed, 0);
  const totalCollected = feeData.reduce((s, f) => s + f.collected, 0);

  return (
    <>
      <PageHeader title="Reports" description="Enrolment, attendance, exam performance and fee analytics." breadcrumbs={[{ label: "Admin", href: "/admin/dashboard" }, { label: "Reports" }]} />
      <form method="get" action="/admin/reports" className="mb-6 flex flex-wrap items-end gap-3">
        <div className="space-y-2"><label htmlFor="classId" className="text-sm font-medium">Class</label>
          <select id="classId" name="classId" defaultValue={classId} className="flex h-11 min-w-[200px] rounded-[10px] border border-input bg-card px-3 text-sm shadow-sm"><option value="">All classes</option>{classes.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}</select></div>
        <div className="space-y-2"><label htmlFor="from" className="text-sm font-medium">From</label>
          <input id="from" name="from" type="date" defaultValue={first(sp.from) ?? ""} className="flex h-11 rounded-[10px] border border-input bg-card px-3 text-sm shadow-sm" /></div>
        <div className="space-y-2"><label htmlFor="to" className="text-sm font-medium">To</label>
          <input id="to" name="to" type="date" defaultValue={first(sp.to) ?? ""} className="flex h-11 rounded-[10px] border border-input bg-card px-3 text-sm shadow-sm" /></div>
        <Button type="submit" variant="outline">Apply</Button>
        {(classId || from || to) && <Button asChild variant="ghost"><Link href="/admin/reports">Reset</Link></Button>}
      </form>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-5"><h2 className="font-semibold">Class-wise student count</h2><p className="mb-4 text-sm text-muted-foreground">Students enrolled per class</p>
          <SimpleBarChart data={enrolment} series={[{ key: "students", label: "Students" }]} /></Card>
        <Card className="p-5"><h2 className="font-semibold">Student enrolment by admission month</h2><p className="mb-4 text-sm text-muted-foreground">Admissions in the selected date range</p>
          <SimpleBarChart data={admissionsData} series={[{ key: "admissions", label: "Admissions" }]} /></Card>
        <Card className="p-5"><h2 className="font-semibold">Attendance percentage</h2><p className="mb-4 text-sm text-muted-foreground">Share of records marked present, by class</p>
          <SimpleBarChart data={attendanceData} series={[{ key: "percent", label: "Present %", color: "#16A34A" }]} unit="%" /></Card>
        <Card className="p-5"><h2 className="font-semibold">Examination performance</h2><p className="mb-4 text-sm text-muted-foreground">Average percentage per examination</p>
          <SimpleBarChart data={examData} series={[{ key: "average", label: "Average %", color: "#F59E0B" }]} unit="%" /></Card>
        <Card className="p-5"><h2 className="font-semibold">Fee collection</h2><p className="mb-4 text-sm text-muted-foreground">Billed vs collected per fee structure</p>
          <SimpleBarChart data={feeData} series={[{ key: "billed", label: "Billed" }, { key: "collected", label: "Collected", color: "#16A34A" }]} /></Card>
        <Card className="p-5"><h2 className="font-semibold">Collected vs outstanding</h2><p className="mb-4 text-sm text-muted-foreground">Totals across the selected fees</p>
          <SimplePieChart data={[{ name: "Collected", value: totalCollected }, { name: "Outstanding", value: Math.max(0, totalBilled - totalCollected) }]} /></Card>
      </div>

      <h2 className="mb-3 mt-8 font-semibold">Pending payments</h2>
      <DataTable
        columns={["Student", "Fee", "Balance", "Due", "Status"]} emptyTitle="No pending payments" emptyText="All fees in this selection are fully paid."
        rows={pendingFees.map((f) => {
          const paid = f.payments.reduce((s, p) => s + toNumber(p.amount), 0);
          return {
            id: f.id,
            cells: [<Link key="s" href={`/admin/fees/${f.id}`} className="font-medium hover:text-primary">{f.student.user.name}</Link>, f.feeStructure.name, formatCurrency(Math.max(0, toNumber(f.amount) - paid)), fmtDate(f.dueDate), <Badge key="b" variant={f.status === "PARTIAL" ? "warning" : "destructive"}>{f.status.toLowerCase()}</Badge>],
          };
        })}
      />
    </>
  );
}
