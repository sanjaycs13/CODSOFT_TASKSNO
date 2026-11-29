import type { Metadata } from "next";
import { createTeacherAction } from "@/actions/teachers";
import { ResourceForm } from "@/components/admin/resource-form";
import { PageHeader } from "@/components/shared/page-header";
import { Card } from "@/components/ui/card";
import { teacherFields } from "@/lib/admin-forms";
import { requirePageRole } from "@/lib/auth-guards";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Add teacher" };

export default async function NewTeacherPage() {
  await requirePageRole("ADMIN");
  const departments = await prisma.department.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } });
  return (
    <>
      <PageHeader title="Add teacher" breadcrumbs={[{ label: "Admin", href: "/admin/dashboard" }, { label: "Teachers", href: "/admin/teachers" }, { label: "New" }]} />
      <Card className="p-6">
        <ResourceForm fields={teacherFields({ departments: departments.map((d) => ({ value: d.id, label: d.name })), create: true })} action={createTeacherAction} submitLabel="Create teacher" cancelHref="/admin/teachers" />
      </Card>
    </>
  );
}
