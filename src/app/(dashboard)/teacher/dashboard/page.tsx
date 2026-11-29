import type { Metadata } from "next";
import { GraduationCap, School } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { Card } from "@/components/ui/card";
import { requirePageRole } from "@/lib/auth-guards";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Teacher dashboard" };

export default async function TeacherDashboardPage() {
  const user = await requirePageRole("TEACHER");

  // Only the classes assigned to this teacher.
  const teacher = await prisma.teacher.findUnique({
    where: { userId: user.id },
    select: { classSubjects: { select: { classId: true } } },
  });
  const classIds = [...new Set(teacher?.classSubjects.map((c) => c.classId) ?? [])];
  const students = classIds.length ? await prisma.enrollment.count({ where: { classId: { in: classIds } } }) : 0;

  return (
    <>
      <PageHeader title={`Welcome, ${user.name}`} description="Your classes and students at a glance." breadcrumbs={[{ label: "Teacher" }, { label: "Overview" }]} />
      <div className="grid gap-4 sm:grid-cols-2">
        <StatCard label="Assigned classes" value={classIds.length} icon={School} />
        <StatCard label="Total students" value={students} icon={GraduationCap} />
      </div>
      <Card className="mt-6 p-6 text-sm text-muted-foreground">Signed in successfully. Attendance, examinations, marks and timetable tools are added in the next phases.</Card>
    </>
  );
}
