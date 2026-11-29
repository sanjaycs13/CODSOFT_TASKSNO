"use server";

import { revalidatePath } from "next/cache";
import { audit, formDataToObject, FORBIDDEN, prismaMessage, requireActionUser, valuesFrom, type FormState } from "@/lib/action-helpers";
import { prisma } from "@/lib/prisma";

/** Shared by admin and teacher results pages. Teachers may only enter marks for exams of classes/subjects they teach. */
export async function saveMarksAction(examId: string, _prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireActionUser("ADMIN", "TEACHER");
  if (!user) return FORBIDDEN;

  const exam = await prisma.examination.findUnique({
    where: { id: examId },
    select: { maxMarks: true, classSubject: { select: { classId: true, teacher: { select: { userId: true } } } } },
  });
  if (!exam) return { message: "Examination not found." };
  if (user.role === "TEACHER" && exam.classSubject.teacher?.userId !== user.id) return FORBIDDEN;

  const raw = formDataToObject(formData);
  const enrolled = await prisma.enrollment.findMany({ where: { classId: exam.classSubject.classId }, select: { studentId: true } });
  const entries: { studentId: string; marks: number }[] = [];
  for (const { studentId } of enrolled) {
    const v = formData.get(`marks_${studentId}`);
    if (typeof v !== "string" || v.trim() === "") continue;
    const n = Number(v);
    if (!Number.isFinite(n) || n < 0 || n > exam.maxMarks) {
      return { message: `Marks must be between 0 and ${exam.maxMarks}. Please correct the values and save again.`, values: valuesFrom(raw) };
    }
    entries.push({ studentId, marks: n });
  }
  if (entries.length === 0) return { message: "Enter marks for at least one student." };

  try {
    await prisma.$transaction(
      entries.map((e) =>
        prisma.examResult.upsert({
          where: { examinationId_studentId: { examinationId: examId, studentId: e.studentId } },
          update: { marksObtained: String(e.marks), enteredById: user.id },
          create: { examinationId: examId, studentId: e.studentId, marksObtained: String(e.marks), enteredById: user.id },
        }),
      ),
    );
  } catch (e) {
    return { message: prismaMessage(e) };
  }
  await audit(user.id, "ENTER_MARKS", "Examination", examId);
  revalidatePath("/admin/results");
  revalidatePath("/teacher/results");
  revalidatePath("/teacher/marks");
  revalidatePath("/admin/examinations");
  return { ok: true, message: `Marks saved for ${entries.length} students.` };
}
