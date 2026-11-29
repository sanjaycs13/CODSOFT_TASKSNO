import type { Metadata } from "next";
import Link from "next/link";
import { BookOpen, CalendarCheck, GraduationCap, School, Users, Wallet } from "lucide-react";
import { SimpleBarChart, SimpleLineChart } from "@/components/charts/simple-charts";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { requirePageRole } from "@/lib/auth-guards";
import { classLabel, fmtDate, toNumber } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { formatCurrency } from "@/lib/utils";

export const metadata: Metadata = { title: "Admin dashboard" };

export default async function AdminDashboardPage() {
  const user = await requirePageRole("ADMIN");
  const today = new Date(new Date().toISOString().slice(0, 10) + "T00:00:00.000Z");

  const [students, teachers, classCount, courses, latestDay, classes, recentStudents, upcoming, activities, unpaidFees, unpaidPayments] = await Promise.all([
    prisma.student.count(),
    prisma.teacher.count(),
    prisma.class.count(),
    prisma.course.count(),
    prisma.attendance.findFirst({ orderBy: { date: "desc" }, select: { date: true } }),
    prisma.class.findMany({ orderBy: [{ name: "asc" }, { section: "asc" }], select: { name: true, section: true, _count: { select: { enrollments: true } } } }),
    prisma.student.findMany({ orderBy: { createdAt: "desc" }, take: 5, select: { id: true, studentCode: true, user: { select: { name: true } }, enrollments: { take: 1, orderBy: { createdAt: "desc" }, select: { class: { select: { name: true, section: true } } } } } }),
    prisma.examination.findMany({ where: { examDate: { gte: today } }, orderBy: { examDate: "asc" }, take: 5, select: { id: true, name: true, examDate: true, classSubject: { select: { class: { select: { name: true, section: true } }, subject: { select: { name: true } } } } } }),
    prisma.auditLog.findMany({ orderBy: { createdAt: "desc" }, take: 6, select: { id: true, action: true, entity: true, createdAt: true, actor: { select: { name: true } } } }),
    prisma.fee.aggregate({ where: { status: { in: ["PENDING", "PARTIAL"] } }, _sum: { amount: true } }),
    prisma.payment.aggregate({ where: { fee: { status: { in: ["PENDING", "PARTIAL"] } } }, _sum: { amount: true } }),
  ]);

  // Attendance: today if available, otherwise the most recent day with records. Last 7 days for the trend.
  const statDay = latestDay?.date ?? null;
  const trendRows = await prisma.attendance.groupBy({ by: ["date", "status"], _count: { _all: true }, orderBy: { date: "desc" }, take: 40 });
  const byDate = new Map<string, { present: number; total: number }>();
  for (const r of trendRows) {
    const k = fmtDate(r.date);
    const e = byDate.get(k) ?? { present: 0, total: 0 };
    e.total += r._count._all;
    if (r.status === "PRESENT") e.present += r._count._all;
    byDate.set(k, e);
  }
  const trend = [...byDate.entries()].slice(0, 7).reverse().map(([d, v]) => ({ name: d.slice(5), value: Math.round((v.present / v.total) * 100) }));
  const latest = statDay ? byDate.get(fmtDate(statDay)) : undefined;
  const attendanceLabel = statDay && fmtDate(statDay) === fmtDate(today) ? "Attendance today" : statDay ? `Attendance (${fmtDate(statDay)})` : "Attendance";
  const attendanceValue = latest ? `${Math.round((latest.present / latest.total) * 100)}%` : "No records";

  const pending = Math.max(0, toNumber(unpaidFees._sum.amount) - toNumber(unpaidPayments._sum.amount));
  const enrollmentData = classes.map((c) => ({ name: classLabel(c), students: c._count.enrollments }));

  return (
    <>
      <PageHeader title={`Welcome back, ${user.name}`} description="Here is what is happening across your institution." breadcrumbs={[{ label: "Admin" }, { label: "Overview" }]} />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard label="Total Students" value={students} icon={GraduationCap} />
        <StatCard label="Total Teachers" value={teachers} icon={Users} />
        <StatCard label="Total Classes" value={classCount} icon={School} />
        <StatCard label="Total Courses" value={courses} icon={BookOpen} />
        <StatCard label={attendanceLabel} value={attendanceValue} icon={CalendarCheck} />
        <StatCard label="Pending fees" value={formatCurrency(pending)} icon={Wallet} />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card className="p-5">
          <h2 className="font-semibold">Students per class</h2>
          <p className="mb-4 text-sm text-muted-foreground">Current enrolment by class</p>
          <SimpleBarChart data={enrollmentData} series={[{ key: "students", label: "Students" }]} />
        </Card>
        <Card className="p-5">
          <h2 className="font-semibold">Attendance trend</h2>
          <p className="mb-4 text-sm text-muted-foreground">Percentage present, last recorded days</p>
          <SimpleLineChart data={trend} dataKey="value" label="Present %" unit="%" />
        </Card>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card className="p-5">
          <div className="mb-3 flex items-center justify-between"><h2 className="font-semibold">Recent students</h2><Link href="/admin/students" className="text-sm font-semibold text-primary">View all</Link></div>
          {recentStudents.length === 0 ? <p className="text-sm text-muted-foreground">No students yet.</p> : (
            <ul className="divide-y">
              {recentStudents.map((s) => (
                <li key={s.id} className="flex items-center justify-between py-2.5 text-sm">
                  <Link href={`/admin/students/${s.id}`} className="font-medium hover:text-primary">{s.user.name}</Link>
                  <span className="text-muted-foreground">{s.enrollments[0] ? classLabel(s.enrollments[0].class) : s.studentCode}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
        <Card className="p-5">
          <div className="mb-3 flex items-center justify-between"><h2 className="font-semibold">Upcoming examinations</h2><Link href="/admin/examinations" className="text-sm font-semibold text-primary">View all</Link></div>
          {upcoming.length === 0 ? <p className="text-sm text-muted-foreground">No upcoming examinations.</p> : (
            <ul className="divide-y">
              {upcoming.map((e) => (
                <li key={e.id} className="py-2.5 text-sm">
                  <div className="flex items-center justify-between"><span className="font-medium">{e.name}</span><Badge>{fmtDate(e.examDate)}</Badge></div>
                  <p className="text-xs text-muted-foreground">{classLabel(e.classSubject.class)} · {e.classSubject.subject.name}</p>
                </li>
              ))}
            </ul>
          )}
        </Card>
        <Card className="p-5">
          <h2 className="mb-3 font-semibold">Recent activity</h2>
          {activities.length === 0 ? <p className="text-sm text-muted-foreground">No activity yet.</p> : (
            <ul className="divide-y">
              {activities.map((a) => (
                <li key={a.id} className="py-2.5 text-sm">
                  <span className="font-medium">{a.actor?.name ?? "System"}</span>{" "}
                  <span className="text-muted-foreground">{a.action.toLowerCase().replace("_", " ")} {a.entity}</span>
                  <p className="text-xs text-muted-foreground">{fmtDate(a.createdAt)}</p>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </>
  );
}
