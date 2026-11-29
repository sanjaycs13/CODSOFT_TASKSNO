import type { Metadata } from "next";
import type { Prisma } from "@prisma/client";
import Link from "next/link";
import { Eye, Pencil, Plus, Users } from "lucide-react";
import { deleteTeacherAction } from "@/actions/teachers";
import { DataTable } from "@/components/admin/data-table";
import { DeleteButton } from "@/components/admin/delete-button";
import { FilterBar } from "@/components/admin/filter-bar";
import { Pagination } from "@/components/admin/pagination";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { requirePageRole } from "@/lib/auth-guards";
import { first } from "@/lib/format";
import { PAGE_SIZE, pagesFor, parsePage } from "@/lib/pagination";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Teachers" };

export default async function TeachersPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requirePageRole("ADMIN");
  const sp = await searchParams;
  const q = first(sp.q)?.trim() ?? "";
  const departmentId = first(sp.departmentId) ?? "";
  const page = parsePage(first(sp.page));

  const where: Prisma.TeacherWhereInput = {
    ...(q ? { OR: [{ employeeCode: { contains: q, mode: "insensitive" } }, { user: { name: { contains: q, mode: "insensitive" } } }, { user: { email: { contains: q, mode: "insensitive" } } }] } : {}),
    ...(departmentId ? { departmentId } : {}),
  };
  const [total, teachers, departments] = await Promise.all([
    prisma.teacher.count({ where }),
    prisma.teacher.findMany({
      where, orderBy: { employeeCode: "asc" }, skip: (page - 1) * PAGE_SIZE, take: PAGE_SIZE,
      select: { id: true, employeeCode: true, user: { select: { name: true, email: true } }, department: { select: { name: true } }, _count: { select: { classSubjects: true } } },
    }),
    prisma.department.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);
  const pages = pagesFor(total);

  return (
    <>
      <PageHeader title="Teachers" description="Manage teacher accounts and their class assignments." breadcrumbs={[{ label: "Admin", href: "/admin/dashboard" }, { label: "Teachers" }]}
        actions={<Button asChild><Link href="/admin/teachers/new"><Plus /> Add teacher</Link></Button>} />
      <FilterBar action="/admin/teachers" search={q} searchPlaceholder="Search by name, email or employee ID"
        filters={[{ name: "departmentId", label: "All departments", value: departmentId, options: departments.map((d) => ({ value: d.id, label: d.name })) }]} />
      <DataTable
        columns={["Employee ID", "Name", "Email", "Department", "Assignments"]}
        emptyIcon={Users}
        emptyTitle={q || departmentId ? "No matching teachers" : "No teachers yet"}
        emptyText={q || departmentId ? "Try changing the search or filter." : "Add your first teacher to get started."}
        rows={teachers.map((t) => ({
          id: t.id,
          cells: [
            <span key="c" className="font-mono text-xs">{t.employeeCode}</span>,
            <Link key="n" href={`/admin/teachers/${t.id}`} className="font-medium hover:text-primary">{t.user.name}</Link>,
            t.user.email, t.department?.name ?? "-", `${t._count.classSubjects} class-subjects`,
          ],
          actions: (
            <>
              <Button asChild variant="ghost" size="sm"><Link href={`/admin/teachers/${t.id}`}><Eye /> <span className="hidden sm:inline">View</span></Link></Button>
              <Button asChild variant="ghost" size="sm"><Link href={`/admin/teachers/${t.id}/edit`}><Pencil /> <span className="hidden sm:inline">Edit</span></Link></Button>
              <DeleteButton action={deleteTeacherAction.bind(null, t.id)} itemName={t.user.name} />
            </>
          ),
        }))}
      />
      {total > 0 && <Pagination page={Math.min(page, pages)} pages={pages} total={total} basePath="/admin/teachers" params={{ q, departmentId }} />}
    </>
  );
}
