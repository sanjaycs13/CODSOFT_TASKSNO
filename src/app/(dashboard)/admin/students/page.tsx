import type { Metadata } from "next";
import type { Prisma } from "@prisma/client";
import Link from "next/link";
import { Eye, GraduationCap, Pencil, Plus } from "lucide-react";
import { deleteStudentAction } from "@/actions/students";
import { DataTable } from "@/components/admin/data-table";
import { DeleteButton } from "@/components/admin/delete-button";
import { FilterBar } from "@/components/admin/filter-bar";
import { Pagination } from "@/components/admin/pagination";
import { PageHeader } from "@/components/shared/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { classOptions } from "@/lib/admin-resources";
import { requirePageRole } from "@/lib/auth-guards";
import { classLabel, first } from "@/lib/format";
import { PAGE_SIZE, pagesFor, parsePage } from "@/lib/pagination";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Students" };

export default async function StudentsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requirePageRole("ADMIN");
  const sp = await searchParams;
  const q = first(sp.q)?.trim() ?? "";
  const classId = first(sp.classId) ?? "";
  const departmentId = first(sp.departmentId) ?? "";
  const page = parsePage(first(sp.page));

  const where: Prisma.StudentWhereInput = {
    ...(q ? { OR: [{ studentCode: { contains: q, mode: "insensitive" } }, { user: { name: { contains: q, mode: "insensitive" } } }, { user: { email: { contains: q, mode: "insensitive" } } }] } : {}),
    ...(departmentId ? { departmentId } : {}),
    ...(classId ? { enrollments: { some: { classId } } } : {}),
  };

  const [total, students, classes, departments] = await Promise.all([
    prisma.student.count({ where }),
    prisma.student.findMany({
      where, orderBy: { studentCode: "asc" }, skip: (page - 1) * PAGE_SIZE, take: PAGE_SIZE,
      select: {
        id: true, studentCode: true, user: { select: { name: true, email: true, status: true } }, department: { select: { name: true } },
        enrollments: { take: 1, orderBy: { academicYear: { startDate: "desc" } }, select: { class: { select: { name: true, section: true } } } },
      },
    }),
    classOptions(),
    prisma.department.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);
  const pages = pagesFor(total);

  return (
    <>
      <PageHeader
        title="Students"
        description="Manage student accounts, classes and profiles."
        breadcrumbs={[{ label: "Admin", href: "/admin/dashboard" }, { label: "Students" }]}
        actions={<Button asChild><Link href="/admin/students/new"><Plus /> Add student</Link></Button>}
      />
      <FilterBar
        action="/admin/students" search={q} searchPlaceholder="Search by name, email or student ID"
        filters={[
          { name: "classId", label: "All classes", value: classId, options: classes },
          { name: "departmentId", label: "All departments", value: departmentId, options: departments.map((d) => ({ value: d.id, label: d.name })) },
        ]}
      />
      <DataTable
        columns={["Student ID", "Name", "Email", "Class", "Department", "Status"]}
        emptyIcon={GraduationCap}
        emptyTitle={q || classId || departmentId ? "No matching students" : "No students yet"}
        emptyText={q || classId || departmentId ? "Try changing the search or filters." : "Add your first student to get started."}
        rows={students.map((s) => ({
          id: s.id,
          cells: [
            <span key="c" className="font-mono text-xs">{s.studentCode}</span>,
            <Link key="n" href={`/admin/students/${s.id}`} className="font-medium hover:text-primary">{s.user.name}</Link>,
            s.user.email,
            s.enrollments[0] ? classLabel(s.enrollments[0].class) : "-",
            s.department.name,
            <Badge key="s" variant={s.user.status === "ACTIVE" ? "success" : "muted"}>{s.user.status.toLowerCase()}</Badge>,
          ],
          actions: (
            <>
              <Button asChild variant="ghost" size="sm"><Link href={`/admin/students/${s.id}`}><Eye /> <span className="hidden sm:inline">View</span></Link></Button>
              <Button asChild variant="ghost" size="sm"><Link href={`/admin/students/${s.id}/edit`}><Pencil /> <span className="hidden sm:inline">Edit</span></Link></Button>
              <DeleteButton action={deleteStudentAction.bind(null, s.id)} itemName={s.user.name} />
            </>
          ),
        }))}
      />
      {total > 0 && <Pagination page={Math.min(page, pages)} pages={pages} total={total} basePath="/admin/students" params={{ q, classId, departmentId }} />}
    </>
  );
}
