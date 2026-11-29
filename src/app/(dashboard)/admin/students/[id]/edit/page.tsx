import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { updateStudentAction } from "@/actions/students";
import { ResourceForm } from "@/components/admin/resource-form";
import { PageHeader } from "@/components/shared/page-header";
import { Card } from "@/components/ui/card";
import { studentFields } from "@/lib/admin-forms";
import { classOptions } from "@/lib/admin-resources";
import { requirePageRole } from "@/lib/auth-guards";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Edit student" };

export default async function EditStudentPage({ params }: { params: Promise<{ id: string }> }) {
  await requirePageRole("ADMIN");
  const { id } = await params;
  const [student, classes, departments] = await Promise.all([
    prisma.student.findUnique({
      where: { id },
      include: { user: { select: { name: true, email: true } }, enrollments: { take: 1, orderBy: { academicYear: { startDate: "desc" } }, select: { classId: true } } },
    }),
    classOptions(),
    prisma.department.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);
  if (!student) notFound();

  return (
    <>
      <PageHeader title={`Edit ${student.user.name}`} breadcrumbs={[{ label: "Admin", href: "/admin/dashboard" }, { label: "Students", href: "/admin/students" }, { label: "Edit" }]} />
      <Card className="p-6">
        <ResourceForm
          fields={studentFields({ classes, departments: departments.map((d) => ({ value: d.id, label: d.name })), create: false })}
          action={updateStudentAction.bind(null, id)}
          defaults={{
            name: student.user.name, email: student.user.email, studentCode: student.studentCode, phone: student.phone ?? "",
            dateOfBirth: student.dateOfBirth.toISOString().slice(0, 10), gender: student.gender, address: student.address ?? "",
            guardianName: student.guardianName, guardianPhone: student.guardianPhone, admissionDate: student.admissionDate.toISOString().slice(0, 10),
            departmentId: student.departmentId, classId: student.enrollments[0]?.classId ?? "",
          }}
          submitLabel="Save changes"
          cancelHref={`/admin/students/${id}`}
        />
      </Card>
    </>
  );
}
