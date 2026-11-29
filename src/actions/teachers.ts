"use server";

import bcrypt from "bcryptjs";
import { ActionError, audit, runAction, runDelete, type FormState } from "@/lib/action-helpers";
import { prisma } from "@/lib/prisma";
import { assignmentSchema, teacherCreateSchema, teacherUpdateSchema } from "@/validations/people";

const UNIQUE = "A teacher or user with this email or employee ID already exists.";

export async function createTeacherAction(_prev: FormState, formData: FormData): Promise<FormState> {
  return runAction({
    roles: ["ADMIN"], schema: teacherCreateSchema, formData, uniqueMessage: UNIQUE,
    revalidate: ["/admin/teachers", "/admin/dashboard"], redirectTo: "/admin/teachers",
    handler: async (d, user) => {
      const passwordHash = await bcrypt.hash(d.password, 12);
      const created = await prisma.user.create({
        data: {
          email: d.email, name: d.name, role: "TEACHER", passwordHash,
          teacher: { create: { employeeCode: d.employeeCode, phone: d.phone ?? null, qualification: d.qualification ?? null, joinedAt: d.joinedAt, departmentId: d.departmentId ?? null } },
        },
        select: { id: true },
      });
      await audit(user.id, "CREATE", "Teacher", created.id);
    },
  });
}

export async function updateTeacherAction(id: string, _prev: FormState, formData: FormData): Promise<FormState> {
  return runAction({
    roles: ["ADMIN"], schema: teacherUpdateSchema, formData, uniqueMessage: UNIQUE,
    revalidate: ["/admin/teachers", `/admin/teachers/${id}`], redirectTo: `/admin/teachers/${id}`,
    handler: async (d, user) => {
      const teacher = await prisma.teacher.findUnique({ where: { id }, select: { userId: true } });
      if (!teacher) throw new ActionError("Teacher not found.");
      const passwordHash = d.password ? await bcrypt.hash(d.password, 12) : undefined;
      await prisma.$transaction([
        prisma.user.update({ where: { id: teacher.userId }, data: { name: d.name, email: d.email, ...(passwordHash ? { passwordHash } : {}) } }),
        prisma.teacher.update({ where: { id }, data: { employeeCode: d.employeeCode, phone: d.phone ?? null, qualification: d.qualification ?? null, joinedAt: d.joinedAt, departmentId: d.departmentId ?? null } }),
      ]);
      await audit(user.id, "UPDATE", "Teacher", id);
    },
  });
}

export async function deleteTeacherAction(id: string) {
  return runDelete(["ADMIN"], async (user) => {
    const teacher = await prisma.teacher.findUnique({ where: { id }, select: { userId: true } });
    if (!teacher) throw new ActionError("Teacher not found.");
    await prisma.user.delete({ where: { id: teacher.userId } });
    await audit(user.id, "DELETE", "Teacher", id);
  }, ["/admin/teachers", "/admin/dashboard"]);
}

/** Assign a teacher to teach a subject in a class. */
export async function assignTeacherAction(teacherId: string, _prev: FormState, formData: FormData): Promise<FormState> {
  return runAction({
    roles: ["ADMIN"], schema: assignmentSchema, formData, revalidate: [`/admin/teachers/${teacherId}`, "/admin/teachers"],
    handler: async (d, user) => {
      await prisma.classSubject.upsert({
        where: { classId_subjectId: { classId: d.classId, subjectId: d.subjectId } },
        update: { teacherId },
        create: { classId: d.classId, subjectId: d.subjectId, teacherId },
      });
      await audit(user.id, "ASSIGN", "Teacher", teacherId);
      return "Assignment saved.";
    },
  });
}

export async function unassignTeacherAction(classSubjectId: string, teacherId: string) {
  return runDelete(["ADMIN"], async (user) => {
    await prisma.classSubject.update({ where: { id: classSubjectId }, data: { teacherId: null } });
    await audit(user.id, "UNASSIGN", "Teacher", teacherId);
  }, [`/admin/teachers/${teacherId}`, "/admin/teachers"]);
}
