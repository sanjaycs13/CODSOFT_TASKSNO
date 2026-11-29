import { z } from "zod";
import { checkbox, dateField, optionalStr, requiredStr } from "./helpers";

export const departmentSchema = z.object({
  name: requiredStr("Name", 80),
  code: requiredStr("Code", 12).transform((s) => s.toUpperCase()),
  description: optionalStr(300),
});

export const courseSchema = z.object({
  name: requiredStr("Name", 100),
  code: requiredStr("Code", 20).transform((s) => s.toUpperCase()),
  departmentId: requiredStr("Department"),
  durationYears: z.coerce.number({ invalid_type_error: "Enter a number" }).int("Whole years only").min(1, "At least 1").max(10, "At most 10"),
  description: optionalStr(300),
});

export const classSchema = z.object({
  name: requiredStr("Class name", 20),
  section: requiredStr("Section", 10).transform((s) => s.toUpperCase()),
  capacity: z.preprocess((v) => (v === "" || v == null ? undefined : v), z.coerce.number().int().min(1, "At least 1").max(500).optional()),
  courseId: requiredStr("Course"),
  academicYearId: requiredStr("Academic year"),
});

export const subjectSchema = z.object({
  name: requiredStr("Name", 100),
  code: requiredStr("Code", 20).transform((s) => s.toUpperCase()),
  departmentId: requiredStr("Department"),
  description: optionalStr(300),
});

export const academicYearSchema = z
  .object({ label: requiredStr("Label", 20), startDate: dateField("Start date"), endDate: dateField("End date"), isCurrent: checkbox })
  .refine((d) => d.endDate > d.startDate, { message: "End date must be after the start date", path: ["endDate"] });

export const announcementSchema = z.object({
  title: requiredStr("Title", 150),
  body: requiredStr("Message", 4000),
  audience: z.enum(["ALL", "TEACHERS", "STUDENTS"], { errorMap: () => ({ message: "Select an audience" }) }),
});

const hhmm = z.string({ required_error: "Required" }).regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Use HH:MM (24-hour)");
export const WEEKDAYS = ["MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY", "SUNDAY"] as const;
export const timetableSchema = z
  .object({
    classSubjectId: requiredStr("Class and subject"),
    dayOfWeek: z.enum(WEEKDAYS, { errorMap: () => ({ message: "Select a day" }) }),
    startTime: hhmm,
    endTime: hhmm,
    room: optionalStr(40),
  })
  .refine((d) => d.endTime > d.startTime, { message: "End time must be after the start time", path: ["endTime"] });

export const examinationSchema = z
  .object({
    name: requiredStr("Examination name", 120),
    classSubjectId: requiredStr("Class and subject"),
    examDate: dateField("Exam date"),
    maxMarks: z.coerce.number({ invalid_type_error: "Enter a number" }).int("Whole numbers only").min(1, "At least 1").max(1000),
    passMarks: z.coerce.number({ invalid_type_error: "Enter a number" }).int("Whole numbers only").min(0, "Cannot be negative"),
  })
  .refine((d) => d.passMarks <= d.maxMarks, { message: "Passing marks cannot exceed maximum marks", path: ["passMarks"] });

export const feeStructureSchema = z.object({
  name: requiredStr("Name", 100),
  amount: z.coerce.number({ invalid_type_error: "Enter an amount" }).positive("Amount must be greater than 0").max(10_000_000),
  academicYearId: requiredStr("Academic year"),
  courseId: optionalStr(40),
  description: optionalStr(300),
});

export const assignFeesSchema = z.object({
  feeStructureId: requiredStr("Fee structure"),
  target: requiredStr("Target"),
  dueDate: dateField("Due date"),
});

export const paymentSchema = z.object({
  amount: z.coerce.number({ invalid_type_error: "Enter an amount" }).positive("Amount must be greater than 0").max(10_000_000),
  paidAt: dateField("Payment date"),
  method: z.enum(["CASH", "BANK_TRANSFER", "CARD", "UPI", "CHEQUE", "OTHER"], { errorMap: () => ({ message: "Select a payment method" }) }),
  referenceNumber: optionalStr(60),
  notes: optionalStr(300),
});
