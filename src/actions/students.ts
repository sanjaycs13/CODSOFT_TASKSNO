"use server";

import bcrypt from "bcryptjs";
import { ActionError, audit, runAction, runDelete, type FormState } from "@/lib/action-helpers";
import { prisma } from "@/lib/prisma";
import { studentCreateSchema, studentUpdateSchema } from "@/validations/people";

const UNIQUE = "A student or user with this email or student ID already exists.";

export async function createStudentAction(_prev: FormState, formData: FormData): Promise<FormState> {
  return runAction({
    roles: ["ADMIN"],
    schema: studentCreateSchema,
    formData,
    uniqueMessage: UNIQUE,
    revalidate: ["/admin/students", "/admin/dashboard"],
    redirectTo: "/admin/students",
    handler: async (d, user) => {
      const cls = await prisma.class.findUnique({ where: { id: d.classId }, select: { academicYearId: true } });
      if (!cls) throw new ActionError("The selected class was not found.");
      const passwordHash = await bcrypt.hash(d.password, 12);
      const created = await prisma.user.create({
        data: {
          email: d.email, name: d.name, role: "STUDENT", passwordHash,
          student: {
            create: {
              studentCode: d.studentCode, phone: d.phone ?? null, dateOfBirth: d.dateOfBirth, gender: d.gender, address: d.address ?? null,
              guardianName: d.guardianName, guardianPhone: d.guardianPhone, admissionDate: d.admissionDate, departmentId: d.departmentId,
              enrollments: { create: { classId: d.classId, academicYearId: cls.academicYearId } },
            },
          },
        },
        select: { id: true },
      });
      await audit(user.id, "CREATE", "Student", created.id);
    },
  });
}

export async function updateStudentAction(id: string, _prev: FormState, formData: FormData): Promise<FormState> {
  return runAction({
    roles: ["ADMIN"],
    schema: studentUpdateSchema,
    formData,
    uniqueMessage: UNIQUE,
    revalidate: ["/admin/students", `/admin/students/${id}`, "/admin/dashboard"],
    redirectTo: `/admin/students/${id}`,
    handler: async (d, user) => {
      const [student, cls] = await Promise.all([
        prisma.student.findUnique({ where: { id }, select: { userId: true } }),
        prisma.class.findUnique({ where: { id: d.classId }, select: { academicYearId: true } }),
      ]);
      if (!student) throw new ActionError("Student not found.");
      if (!cls) throw new ActionError("The selected class was not found.");
      const passwordHash = d.password ? await bcrypt.hash(d.password, 12) : undefined;
      await prisma.$transaction([
        prisma.user.update({ where: { id: student.userId }, data: { name: d.name, email: d.email, ...(passwordHash ? { passwordHash } : {}) } }),
        prisma.student.update({
          where: { id },
          data: {
            studentCode: d.studentCode, phone: d.phone ?? null, dateOfBirth: d.dateOfBirth, gender: d.gender, address: d.address ?? null,
            guardianName: d.guardianName, guardianPhone: d.guardianPhone, admissionDate: d.admissionDate, departmentId: d.departmentId,
          },
        }),
        prisma.enrollment.upsert({
          where: { studentId_academicYearId: { studentId: id, academicYearId: cls.academicYearId } },
          update: { classId: d.classId },
          create: { studentId: id, classId: d.classId, academicYearId: cls.academicYearId },
        }),
      ]);
      await audit(user.id, "UPDATE", "Student", id);
    },
  });
}

export async function deleteStudentAction(id: string) {
  return runDelete(["ADMIN"], async (user) => {
    const student = await prisma.student.findUnique({ where: { id }, select: { userId: true } });
    if (!student) throw new ActionError("Student not found.");
    await prisma.user.delete({ where: { id: student.userId } });
    await audit(user.id, "DELETE", "Student", id);
  }, ["/admin/students", "/admin/dashboard"]);
}
