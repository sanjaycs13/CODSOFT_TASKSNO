import type { Metadata } from "next";
import { ClipboardList } from "lucide-react";
import { saveMarksAction } from "@/actions/results";
import { DataTable } from "@/components/admin/data-table";
import { MarksGrid } from "@/components/admin/marks-grid";
import { PageHeader } from "@/components/shared/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { requirePageRole } from "@/lib/auth-guards";
import { classLabel, first, fmtDate, toNumber } from "@/lib/format";
import { gradeFor, percentage } from "@/lib/grades";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Results" };

export default async function AdminResultsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requirePageRole("ADMIN");
  const sp = await searchParams;
  const examId = first(sp.examId) ?? "";

  const exams = await prisma.examination.findMany({
    orderBy: { examDate: "desc" }, take: 100,
    select: { id: true, name: true, examDate: true, classSubject: { select: { class: { select: { name: true, section: true } }, subject: { select: { name: true } } } } },
  });

  let content: React.ReactNode = <Card className="p-8 text-center text-sm text-muted-foreground">{exams.length === 0 ? "Create an examination first, then enter marks here." : "Select an examination to enter or review marks."}</Card>;

  if (examId) {
    const exam = await prisma.examination.findUnique({
      where: { id: examId },
      include: { classSubject: { include: { class: { select: { id: true, name: true, section: true } }, subject: { select: { name: true } } } }, results: { select: { studentId: true, marksObtained: true } } },
    });
    if (exam) {
      const enrollments = await prisma.enrollment.findMany({
        where: { classId: exam.classSubject.class.id }, orderBy: { student: { studentCode: "asc" } },
        select: { student: { select: { id: true, studentCode: true, user: { select: { name: true } } } } },
      });
      const marksOf = new Map(exam.results.map((r) => [r.studentId, toNumber(r.marksObtained)]));
      const rows = enrollments.map((e) => ({ id: e.student.id, name: e.student.user.name, code: e.student.studentCode, marks: marksOf.has(e.student.id) ? String(marksOf.get(e.student.id)) : "" }));

      content = (
        <>
          <Card className="mb-5 flex flex-wrap items-center gap-x-8 gap-y-2 p-4 text-sm">
            <span><span className="text-muted-foreground">Class: </span><b>{classLabel(exam.classSubject.class)}</b></span>
            <span><span className="text-muted-foreground">Subject: </span><b>{exam.classSubject.subject.name}</b></span>
            <span><span className="text-muted-foreground">Date: </span><b>{fmtDate(exam.examDate)}</b></span>
            <span><span className="text-muted-foreground">Max / pass: </span><b>{exam.maxMarks} / {exam.passMarks}</b></span>
          </Card>
          {rows.length === 0 ? <Card className="p-8 text-center text-sm text-muted-foreground">No students are enrolled in this class.</Card> : (
            <MarksGrid key={exam.id} rows={rows} maxMarks={exam.maxMarks} action={saveMarksAction.bind(null, exam.id)} />
          )}
          <h2 className="mb-3 mt-8 font-semibold">Result summary</h2>
          <DataTable
            columns={["Student", "Marks", "Percentage", "Grade", "Result"]} emptyIcon={ClipboardList} emptyTitle="No marks entered yet"
            rows={rows.filter((r) => r.marks !== "").map((r) => {
              const m = Number(r.marks);
              const pct = percentage(m, exam.maxMarks);
              return { id: r.id, cells: [r.name, `${m} / ${exam.maxMarks}`, `${pct}%`, gradeFor(pct), <Badge key="b" variant={m >= exam.passMarks ? "success" : "destructive"}>{m >= exam.passMarks ? "Pass" : "Fail"}</Badge>] };
            })}
          />
        </>
      );
    }
  }

  return (
    <>
      <PageHeader title="Results" description="Enter marks, update them and review grades." breadcrumbs={[{ label: "Admin", href: "/admin/dashboard" }, { label: "Results" }]} />
      <form method="get" action="/admin/results" className="mb-6 flex flex-wrap items-end gap-3">
        <div className="space-y-2">
          <label htmlFor="examId" className="text-sm font-medium">Examination</label>
          <select id="examId" name="examId" defaultValue={examId} className="flex h-11 min-w-[320px] max-w-full rounded-[10px] border border-input bg-card px-3 text-sm shadow-sm">
            <option value="">Select examination...</option>
            {exams.map((e) => <option key={e.id} value={e.id}>{`${classLabel(e.classSubject.class)} · ${e.classSubject.subject.name} · ${e.name} (${fmtDate(e.examDate)})`}</option>)}
          </select>
        </div>
        <Button type="submit" variant="outline">Load</Button>
      </form>
      {content}
    </>
  );
}
