import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Pencil } from "lucide-react";
import { assignTeacherAction, unassignTeacherAction } from "@/actions/teachers";
import { DataTable } from "@/components/admin/data-table";
import { DeleteButton } from "@/components/admin/delete-button";
import { ResourceForm } from "@/components/admin/resource-form";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { classOptions } from "@/lib/admin-resources";
import { requirePageRole } from "@/lib/auth-guards";
import { classLabel, fmtDate } from "@/lib/format";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Teacher profile" };

export default async function TeacherDetailPage({ params }: { params: Promise<{ id: string }> }) {
  await requirePageRole("ADMIN");
  const { id } = await params;
  const [teacher, classes, subjects] = await Promise.all([
    prisma.teacher.findUnique({
      where: { id },
      include: {
        user: { select: { name: true, email: true } },
        department: { select: { name: true } },
        classSubjects: { orderBy: [{ class: { name: "asc" } }, { class: { section: "asc" } }], include: { class: { select: { name: true, section: true } }, subject: { select: { name: true, code: true } } } },
      },
    }),
    classOptions(),
    prisma.subject.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true, code: true } }),
  ]);
  if (!teacher) notFound();

  return (
    <>
      <PageHeader title={teacher.user.name} description={`Employee ID ${teacher.employeeCode}`} breadcrumbs={[{ label: "Admin", href: "/admin/dashboard" }, { label: "Teachers", href: "/admin/teachers" }, { label: teacher.user.name }]}
        actions={<Button asChild><Link href={`/admin/teachers/${id}/edit`}><Pencil /> Edit</Link></Button>} />

      <Card className="mb-6 p-6">
        <dl className="grid gap-5 sm:grid-cols-3">
          {[["Email", teacher.user.email], ["Phone", teacher.phone], ["Department", teacher.department?.name], ["Qualification", teacher.qualification], ["Joined", fmtDate(teacher.joinedAt)]].map(([l, v]) => (
            <div key={l as string}><dt className="text-xs uppercase tracking-wide text-muted-foreground">{l}</dt><dd className="mt-0.5 text-sm font-medium">{v || "-"}</dd></div>
          ))}
        </dl>
      </Card>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <h2 className="mb-3 font-semibold">Assigned classes and subjects</h2>
          <DataTable
            columns={["Class", "Subject"]}
            emptyTitle="No assignments yet"
            emptyText="Use the form to assign this teacher to a class and subject."
            rows={teacher.classSubjects.map((cs) => ({
              id: cs.id,
              cells: [classLabel(cs.class), `${cs.subject.name} (${cs.subject.code})`],
              actions: <DeleteButton action={unassignTeacherAction.bind(null, cs.id, id)} itemName="assignment" label="Remove" />,
            }))}
          />
        </div>
        <Card className="h-fit p-6">
          <h2 className="mb-4 font-semibold">Assign class and subject</h2>
          <ResourceForm
            fields={[
              { name: "classId", label: "Class", type: "select", required: true, options: classes, wide: true },
              { name: "subjectId", label: "Subject", type: "select", required: true, options: subjects.map((s) => ({ value: s.id, label: `${s.name} (${s.code})` })), wide: true },
            ]}
            action={assignTeacherAction.bind(null, id)}
            submitLabel="Assign"
          />
        </Card>
      </div>
    </>
  );
}
