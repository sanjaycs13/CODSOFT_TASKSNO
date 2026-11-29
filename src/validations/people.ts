import { z } from "zod";
import { checkbox, dateField, emailField, optionalPassword, optionalStr, passwordField, requiredStr } from "./helpers";

const genderField = z.enum(["MALE", "FEMALE", "OTHER"], { errorMap: () => ({ message: "Select a gender" }) });

const studentBase = {
  name: requiredStr("Full name", 100),
  email: emailField,
  studentCode: requiredStr("Student ID", 30),
  phone: optionalStr(20),
  dateOfBirth: dateField("Date of birth"),
  gender: genderField,
  address: optionalStr(300),
  guardianName: requiredStr("Guardian name", 100),
  guardianPhone: requiredStr("Guardian contact", 20),
  departmentId: requiredStr("Department"),
  classId: requiredStr("Class"),
  admissionDate: dateField("Admission date"),
};
export const studentCreateSchema = z.object({ ...studentBase, password: passwordField });
export const studentUpdateSchema = z.object({ ...studentBase, password: optionalPassword });

const teacherBase = {
  name: requiredStr("Full name", 100),
  email: emailField,
  employeeCode: requiredStr("Employee ID", 30),
  phone: optionalStr(20),
  qualification: optionalStr(120),
  departmentId: optionalStr(40),
  joinedAt: dateField("Joining date"),
};
export const teacherCreateSchema = z.object({ ...teacherBase, password: passwordField });
export const teacherUpdateSchema = z.object({ ...teacherBase, password: optionalPassword });

export const assignmentSchema = z.object({ classId: requiredStr("Class"), subjectId: requiredStr("Subject") });

export const passwordChangeSchema = z
  .object({ currentPassword: z.string().min(1, "Enter your current password"), newPassword: passwordField, confirmPassword: z.string().min(1, "Confirm the new password") })
  .refine((d) => d.newPassword === d.confirmPassword, { message: "Passwords do not match", path: ["confirmPassword"] });

export { checkbox };
