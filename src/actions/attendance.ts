"use server";

import { revalidatePath } from "next/cache";
import { audit, FORBIDDEN, prismaMessage, requireActionUser, type FormState } from "@/lib/action-helpers";
import { isISODate, parseISODate, todayISO } from "@/lib/format";
import { prisma } from "@/lib/prisma";

/** Shared by admin and teacher attendance pages. Teachers may only mark classes they are assigned to. */
export async function saveAttendanceAction(classId: string, date: string, _prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireActionUser("ADMIN", "TEACHER");
  if (!user) return FORBIDDEN;
  if (!isISODate(date)) return { message: "Invalid date." };
  if (date > todayISO()) return { message: "Attendance cannot be marked for a future date." };

  if (user.role === "TEACHER") {
    const assigned = await prisma.classSubject.count({ where: { classId, teacher: { userId: user.id } } });
    if (!assigned) return FORBIDDEN;
  }

  const enrolled = await prisma.enrollment.findMany({ where: { classId }, select: { studentId: true } });
  const entries: { studentId: string; status: "PRESENT" | "ABSENT" | "LEAVE" }[] = [];
  for (const { studentId } of enrolled) {
    const v = formData.get(`status_${studentId}`);
    if (v === "PRESENT" || v === "ABSENT" || v === "LEAVE") entries.push({ studentId, status: v });
  }
  if (entries.length === 0) return { message: "Select a status for at least one student." };

  const day = parseISODate(date);
  try {
    // One record per student per day: enforced by the database unique constraint and by upsert.
    await prisma.$transaction(
      entries.map((e) =>
        prisma.attendance.upsert({
          where: { studentId_date: { studentId: e.studentId, date: day } },
          update: { status: e.status, updatedById: user.id },
          create: { studentId: e.studentId, classId, date: day, status: e.status, markedById: user.id },
        }),
      ),
    );
  } catch (e) {
    return { message: prismaMessage(e) };
  }
  await audit(user.id, "MARK_ATTENDANCE", "Class", classId);
  revalidatePath("/admin/attendance");
  revalidatePath("/teacher/attendance");
  revalidatePath("/admin/dashboard");
  return { ok: true, message: `Attendance saved for ${entries.length} students.` };
}
