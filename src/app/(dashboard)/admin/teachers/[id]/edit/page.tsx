import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { updateTeacherAction } from "@/actions/teachers";
import { ResourceForm } from "@/components/admin/resource-form";
import { PageHeader } from "@/components/shared/page-header";
import { Card } from "@/components/ui/card";
import { teacherFields } from "@/lib/admin-forms";
import { requirePageRole } from "@/lib/auth-guards";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Edit teacher" };

export default async function EditTeacherPage({ params }: { params: Promise<{ id: string }> }) {
  await requirePageRole("ADMIN");
  const { id } = await params;
  const [teacher, departments] = await Promise.all([
    prisma.teacher.findUnique({ where: { id }, include: { user: { select: { name: true, email: true } } } }),
    prisma.department.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);
  if (!teacher) notFound();

  return (
    <>
      <PageHeader title={`Edit ${teacher.user.name}`} breadcrumbs={[{ label: "Admin", href: "/admin/dashboard" }, { label: "Teachers", href: "/admin/teachers" }, { label: "Edit" }]} />
      <Card className="p-6">
        <ResourceForm
          fields={teacherFields({ departments: departments.map((d) => ({ value: d.id, label: d.name })), create: false })}
          action={updateTeacherAction.bind(null, id)}
          defaults={{
            name: teacher.user.name, email: teacher.user.email, employeeCode: teacher.employeeCode, phone: teacher.phone ?? "",
            qualification: teacher.qualification ?? "", departmentId: teacher.departmentId ?? "", joinedAt: teacher.joinedAt.toISOString().slice(0, 10),
          }}
          submitLabel="Save changes" cancelHref={`/admin/teachers/${id}`}
        />
      </Card>
    </>
  );
}
