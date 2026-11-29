import type { Metadata } from "next";
import { createStudentAction } from "@/actions/students";
import { ResourceForm } from "@/components/admin/resource-form";
import { PageHeader } from "@/components/shared/page-header";
import { Card } from "@/components/ui/card";
import { studentFields } from "@/lib/admin-forms";
import { classOptions } from "@/lib/admin-resources";
import { requirePageRole } from "@/lib/auth-guards";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Add student" };

export default async function NewStudentPage() {
  await requirePageRole("ADMIN");
  const [classes, departments] = await Promise.all([classOptions(), prisma.department.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } })]);
  return (
    <>
      <PageHeader title="Add student" description="Creates the student account and assigns a class." breadcrumbs={[{ label: "Admin", href: "/admin/dashboard" }, { label: "Students", href: "/admin/students" }, { label: "New" }]} />
      <Card className="p-6">
        <ResourceForm fields={studentFields({ classes, departments: departments.map((d) => ({ value: d.id, label: d.name })), create: true })} action={createStudentAction} submitLabel="Create student" cancelHref="/admin/students" />
      </Card>
    </>
  );
}
