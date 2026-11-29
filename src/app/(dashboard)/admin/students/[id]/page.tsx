import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Pencil } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { requirePageRole } from "@/lib/auth-guards";
import { classLabel, fmtDate, toNumber } from "@/lib/format";
import { gradeFor, percentage } from "@/lib/grades";
import { prisma } from "@/lib/prisma";
import { formatCurrency } from "@/lib/utils";

export const metadata: Metadata = { title: "Student details" };

function Detail({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div>
      <dt className="text-xs uppercase tracking-wide text-muted-foreground">{label}</dt>
      <dd className="mt-0.5 text-sm font-medium">{value || "-"}</dd>
    </div>
  );
}

export default async function StudentDetailPage({ params }: { params: Promise<{ id: string }> }) {
  await requirePageRole("ADMIN");
  const { id } = await params;
  const student = await prisma.student.findUnique({
    where: { id },
    include: {
      user: { select: { name: true, email: true, status: true } },
      department: { select: { name: true } },
      enrollments: { take: 1, orderBy: { academicYear: { startDate: "desc" } }, include: { class: { select: { name: true, section: true } }, academicYear: { select: { label: true } } } },
      results: { orderBy: { createdAt: "desc" }, take: 8, include: { examination: { select: { name: true, maxMarks: true, passMarks: true, classSubject: { select: { subject: { select: { name: true } } } } } } } },
      fees: { include: { feeStructure: { select: { name: true } }, payments: { select: { amount: true } } } },
    },
  });
  if (!student) notFound();

  const [present, total] = await Promise.all([
    prisma.attendance.count({ where: { studentId: id, status: "PRESENT" } }),
    prisma.attendance.count({ where: { studentId: id } }),
  ]);
  const enrol = student.enrollments[0];

  return (
    <>
      <PageHeader
        title={student.user.name}
        description={`Student ID ${student.studentCode}`}
        breadcrumbs={[{ label: "Admin", href: "/admin/dashboard" }, { label: "Students", href: "/admin/students" }, { label: student.user.name }]}
        actions={<Button asChild><Link href={`/admin/students/${id}/edit`}><Pencil /> Edit</Link></Button>}
      />
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="p-6 lg:col-span-2">
          <h2 className="mb-4 font-semibold">Profile</h2>
          <dl className="grid gap-5 sm:grid-cols-2">
            <Detail label="Email" value={student.user.email} />
            <Detail label="Phone" value={student.phone} />
            <Detail label="Date of birth" value={fmtDate(student.dateOfBirth)} />
            <Detail label="Gender" value={student.gender.toLowerCase()} />
            <Detail label="Department" value={student.department.name} />
            <Detail label="Class" value={enrol ? `${classLabel(enrol.class)} (${enrol.academicYear.label})` : ""} />
            <Detail label="Admission date" value={fmtDate(student.admissionDate)} />
            <Detail label="Account" value={<Badge variant={student.user.status === "ACTIVE" ? "success" : "muted"}>{student.user.status.toLowerCase()}</Badge>} />
            <Detail label="Guardian" value={student.guardianName} />
            <Detail label="Guardian contact" value={student.guardianPhone} />
            <div className="sm:col-span-2"><Detail label="Address" value={student.address} /></div>
          </dl>
        </Card>
        <Card className="p-6">
          <h2 className="mb-4 font-semibold">Attendance</h2>
          <p className="text-4xl font-bold text-primary">{total ? `${Math.round((present / total) * 100)}%` : "-"}</p>
          <p className="mt-1 text-sm text-muted-foreground">{total ? `${present} of ${total} days present` : "No attendance recorded"}</p>
        </Card>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card className="p-6">
          <h2 className="mb-3 font-semibold">Recent results</h2>
          {student.results.length === 0 ? <p className="text-sm text-muted-foreground">No results yet.</p> : (
            <ul className="divide-y">
              {student.results.map((r) => {
                const marks = toNumber(r.marksObtained);
                const pct = percentage(marks, r.examination.maxMarks);
                return (
                  <li key={r.id} className="flex items-center justify-between py-2.5 text-sm">
                    <div><p className="font-medium">{r.examination.name}</p><p className="text-xs text-muted-foreground">{r.examination.classSubject.subject.name}</p></div>
                    <div className="text-right"><p>{marks} / {r.examination.maxMarks}</p><Badge variant={marks >= r.examination.passMarks ? "success" : "destructive"}>{gradeFor(pct)} · {pct}%</Badge></div>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>
        <Card className="p-6">
          <h2 className="mb-3 font-semibold">Fees</h2>
          {student.fees.length === 0 ? <p className="text-sm text-muted-foreground">No fees assigned.</p> : (
            <ul className="divide-y">
              {student.fees.map((f) => {
                const paid = f.payments.reduce((s, p) => s + toNumber(p.amount), 0);
                return (
                  <li key={f.id} className="flex items-center justify-between py-2.5 text-sm">
                    <div><Link href={`/admin/fees/${f.id}`} className="font-medium hover:text-primary">{f.feeStructure.name}</Link><p className="text-xs text-muted-foreground">Paid {formatCurrency(paid)} of {formatCurrency(toNumber(f.amount))}</p></div>
                    <Badge variant={f.status === "PAID" ? "success" : f.status === "PARTIAL" ? "warning" : "destructive"}>{f.status.toLowerCase()}</Badge>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>
      </div>
    </>
  );
}
