import type { Metadata } from "next";
import { CalendarCheck, GraduationCap, School } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { Card } from "@/components/ui/card";
import { requirePageRole } from "@/lib/auth-guards";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Student dashboard" };

export default async function StudentDashboardPage() {
  const user = await requirePageRole("STUDENT");

  // Only this student's own record.
  const student = await prisma.student.findUnique({
    where: { userId: user.id },
    select: {
      id: true,
      studentCode: true,
      department: { select: { name: true } },
      enrollments: { where: { academicYear: { isCurrent: true } }, take: 1, select: { class: { select: { name: true, section: true } } } },
    },
  });

  let attendance = "No records";
  if (student) {
    const [total, present] = await Promise.all([
      prisma.attendance.count({ where: { studentId: student.id } }),
      prisma.attendance.count({ where: { studentId: student.id, status: "PRESENT" } }),
    ]);
    if (total > 0) attendance = `${Math.round((present / total) * 100)}%`;
  }
  const cls = student?.enrollments[0]?.class;

  return (
    <>
      <PageHeader title={`Welcome back, ${user.name}`} description={student ? `Student ID ${student.studentCode}` : "Your student profile is not set up yet."} breadcrumbs={[{ label: "Student" }, { label: "Overview" }]} />
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Class" value={cls ? `${cls.name}-${cls.section}` : "Not assigned"} icon={School} />
        <StatCard label="Department" value={student?.department.name ?? "Not assigned"} icon={GraduationCap} />
        <StatCard label="Attendance" value={attendance} icon={CalendarCheck} />
      </div>
      <Card className="mt-6 p-6 text-sm text-muted-foreground">Signed in successfully. Results, fees, timetable and announcements are added in the next phases.</Card>
    </>
  );
}
