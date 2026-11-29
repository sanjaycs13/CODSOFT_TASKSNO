import type { Prisma } from "@prisma/client";
import { z } from "zod";
import { classLabel, fmtDate, toNumber } from "@/lib/format";
import type { Field, FormValues, Option } from "@/lib/form-types";
import { PAGE_SIZE } from "@/lib/pagination";
import { prisma } from "@/lib/prisma";
import {
  academicYearSchema,
  announcementSchema,
  classSchema,
  courseSchema,
  departmentSchema,
  examinationSchema,
  feeStructureSchema,
  subjectSchema,
  timetableSchema,
  WEEKDAYS,
} from "@/validations/admin";

export type ListResult = { rows: { id: string; cells: string[] }[]; total: number };

export type Resource = {
  key: string;
  title: string;
  singular: string;
  description: string;
  columns: string[];
  searchHint: string;
  fields: () => Promise<Field[]>;
  schema: z.ZodTypeAny;
  list: (q: { search: string; page: number }) => Promise<ListResult>;
  load: (id: string) => Promise<FormValues | null>;
  create: (data: unknown, userId: string) => Promise<unknown>;
  update: (id: string, data: unknown, userId: string) => Promise<unknown>;
  remove: (id: string) => Promise<unknown>;
  rowActions?: (id: string) => { label: string; href: string }[];
};

type Def<S extends z.ZodTypeAny> = Omit<Resource, "schema" | "create" | "update"> & {
  schema: S;
  create: (data: z.infer<S>, userId: string) => Promise<unknown>;
  update: (id: string, data: z.infer<S>, userId: string) => Promise<unknown>;
};
function define<S extends z.ZodTypeAny>(def: Def<S>): Resource {
  return def as unknown as Resource;
}

const page = (n: number) => ({ skip: (n - 1) * PAGE_SIZE, take: PAGE_SIZE });
const contains = (q: string) => ({ contains: q, mode: "insensitive" as const });
const iso = (d: Date) => d.toISOString().slice(0, 10);

// ── option loaders ──
const departmentOptions = async (): Promise<Option[]> =>
  (await prisma.department.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } })).map((d) => ({ value: d.id, label: d.name }));
const courseOptions = async (): Promise<Option[]> =>
  (await prisma.course.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } })).map((c) => ({ value: c.id, label: c.name }));
const yearOptions = async (): Promise<Option[]> =>
  (await prisma.academicYear.findMany({ orderBy: { startDate: "desc" }, select: { id: true, label: true } })).map((y) => ({ value: y.id, label: y.label }));
export const classOptions = async (): Promise<Option[]> =>
  (
    await prisma.class.findMany({
      orderBy: [{ academicYear: { startDate: "desc" } }, { name: "asc" }, { section: "asc" }],
      select: { id: true, name: true, section: true, academicYear: { select: { label: true } } },
    })
  ).map((c) => ({ value: c.id, label: `${classLabel(c)} (${c.academicYear.label})` }));
export const classSubjectOptions = async (): Promise<Option[]> =>
  (
    await prisma.classSubject.findMany({
      orderBy: [{ class: { name: "asc" } }, { class: { section: "asc" } }, { subject: { name: "asc" } }],
      select: { id: true, class: { select: { name: true, section: true } }, subject: { select: { name: true } }, teacher: { select: { user: { select: { name: true } } } } },
    })
  ).map((cs) => ({ value: cs.id, label: `${classLabel(cs.class)} · ${cs.subject.name}${cs.teacher ? ` (${cs.teacher.user.name})` : ""}` }));

const text = (name: string, label: string, extra: Partial<Field> = {}): Field => ({ name, label, required: true, ...extra });

// ── resources ──
const departments = define({
  key: "departments", title: "Departments", singular: "Department", description: "Academic departments of the institution.",
  columns: ["Name", "Code", "Students", "Teachers", "Courses"], searchHint: "Search by name or code",
  schema: departmentSchema,
  fields: async () => [text("name", "Department name"), text("code", "Code", { placeholder: "SCI" }), { name: "description", label: "Description", type: "textarea", wide: true }],
  list: async ({ search, page: p }) => {
    const where: Prisma.DepartmentWhereInput = search ? { OR: [{ name: contains(search) }, { code: contains(search) }] } : {};
    const [total, rows] = await Promise.all([
      prisma.department.count({ where }),
      prisma.department.findMany({ where, orderBy: { name: "asc" }, ...page(p), include: { _count: { select: { students: true, teachers: true, courses: true } } } }),
    ]);
    return { total, rows: rows.map((d) => ({ id: d.id, cells: [d.name, d.code, String(d._count.students), String(d._count.teachers), String(d._count.courses)] })) };
  },
  load: async (id) => {
    const d = await prisma.department.findUnique({ where: { id } });
    return d && { name: d.name, code: d.code, description: d.description ?? "" };
  },
  create: (d) => prisma.department.create({ data: { name: d.name, code: d.code, description: d.description ?? null } }),
  update: (id, d) => prisma.department.update({ where: { id }, data: { name: d.name, code: d.code, description: d.description ?? null } }),
  remove: (id) => prisma.department.delete({ where: { id } }),
});

const courses = define({
  key: "courses", title: "Courses", singular: "Course", description: "Courses offered by each department.",
  columns: ["Name", "Code", "Department", "Duration", "Classes"], searchHint: "Search by name or code",
  schema: courseSchema,
  fields: async () => [
    text("name", "Course name"), text("code", "Code"),
    text("departmentId", "Department", { type: "select", options: await departmentOptions() }),
    text("durationYears", "Duration (years)", { type: "number", step: "1" }),
    { name: "description", label: "Description", type: "textarea", wide: true },
  ],
  list: async ({ search, page: p }) => {
    const where: Prisma.CourseWhereInput = search ? { OR: [{ name: contains(search) }, { code: contains(search) }] } : {};
    const [total, rows] = await Promise.all([
      prisma.course.count({ where }),
      prisma.course.findMany({ where, orderBy: { name: "asc" }, ...page(p), include: { department: { select: { name: true } }, _count: { select: { classes: true } } } }),
    ]);
    return { total, rows: rows.map((c) => ({ id: c.id, cells: [c.name, c.code, c.department.name, `${c.durationYears} yr`, String(c._count.classes)] })) };
  },
  load: async (id) => {
    const c = await prisma.course.findUnique({ where: { id } });
    return c && { name: c.name, code: c.code, departmentId: c.departmentId, durationYears: String(c.durationYears), description: c.description ?? "" };
  },
  create: (d) => prisma.course.create({ data: { name: d.name, code: d.code, departmentId: d.departmentId, durationYears: d.durationYears, description: d.description ?? null } }),
  update: (id, d) => prisma.course.update({ where: { id }, data: { name: d.name, code: d.code, departmentId: d.departmentId, durationYears: d.durationYears, description: d.description ?? null } }),
  remove: (id) => prisma.course.delete({ where: { id } }),
});

const classes = define({
  key: "classes", title: "Classes", singular: "Class", description: "Classes and sections for each academic year.",
  columns: ["Class", "Course", "Academic year", "Students", "Capacity"], searchHint: "Search by class name",
  schema: classSchema,
  fields: async () => [
    text("name", "Class name", { placeholder: "10" }), text("section", "Section", { placeholder: "A" }),
    text("courseId", "Course", { type: "select", options: await courseOptions() }),
    text("academicYearId", "Academic year", { type: "select", options: await yearOptions() }),
    { name: "capacity", label: "Capacity", type: "number", step: "1", hint: "Optional" },
  ],
  list: async ({ search, page: p }) => {
    const where: Prisma.ClassWhereInput = search ? { name: contains(search) } : {};
    const [total, rows] = await Promise.all([
      prisma.class.count({ where }),
      prisma.class.findMany({ where, orderBy: [{ academicYear: { startDate: "desc" } }, { name: "asc" }, { section: "asc" }], ...page(p), include: { course: { select: { name: true } }, academicYear: { select: { label: true } }, _count: { select: { enrollments: true } } } }),
    ]);
    return { total, rows: rows.map((c) => ({ id: c.id, cells: [classLabel(c), c.course.name, c.academicYear.label, String(c._count.enrollments), c.capacity ? String(c.capacity) : "-"] })) };
  },
  load: async (id) => {
    const c = await prisma.class.findUnique({ where: { id } });
    return c && { name: c.name, section: c.section, courseId: c.courseId, academicYearId: c.academicYearId, capacity: c.capacity ? String(c.capacity) : "" };
  },
  create: (d) => prisma.class.create({ data: { name: d.name, section: d.section, capacity: d.capacity ?? null, courseId: d.courseId, academicYearId: d.academicYearId } }),
  update: (id, d) => prisma.class.update({ where: { id }, data: { name: d.name, section: d.section, capacity: d.capacity ?? null, courseId: d.courseId, academicYearId: d.academicYearId } }),
  remove: (id) => prisma.class.delete({ where: { id } }),
});

const subjects = define({
  key: "subjects", title: "Subjects", singular: "Subject", description: "Subjects taught across classes.",
  columns: ["Name", "Code", "Department", "Used in classes"], searchHint: "Search by name or code",
  schema: subjectSchema,
  fields: async () => [
    text("name", "Subject name"), text("code", "Code"),
    text("departmentId", "Department", { type: "select", options: await departmentOptions() }),
    { name: "description", label: "Description", type: "textarea", wide: true },
  ],
  list: async ({ search, page: p }) => {
    const where: Prisma.SubjectWhereInput = search ? { OR: [{ name: contains(search) }, { code: contains(search) }] } : {};
    const [total, rows] = await Promise.all([
      prisma.subject.count({ where }),
      prisma.subject.findMany({ where, orderBy: { name: "asc" }, ...page(p), include: { department: { select: { name: true } }, _count: { select: { classSubjects: true } } } }),
    ]);
    return { total, rows: rows.map((s) => ({ id: s.id, cells: [s.name, s.code, s.department.name, String(s._count.classSubjects)] })) };
  },
  load: async (id) => {
    const s = await prisma.subject.findUnique({ where: { id } });
    return s && { name: s.name, code: s.code, departmentId: s.departmentId, description: s.description ?? "" };
  },
  create: (d) => prisma.subject.create({ data: { name: d.name, code: d.code, departmentId: d.departmentId, description: d.description ?? null } }),
  update: (id, d) => prisma.subject.update({ where: { id }, data: { name: d.name, code: d.code, departmentId: d.departmentId, description: d.description ?? null } }),
  remove: (id) => prisma.subject.delete({ where: { id } }),
});

const academicYears = define({
  key: "academic-years", title: "Academic years", singular: "Academic year", description: "Define academic years and choose the current one.",
  columns: ["Label", "Starts", "Ends", "Current"], searchHint: "Search by label",
  schema: academicYearSchema,
  fields: async () => [
    text("label", "Label", { placeholder: "2026-2027" }), text("startDate", "Start date", { type: "date" }), text("endDate", "End date", { type: "date" }),
    { name: "isCurrent", label: "This is the current academic year", type: "checkbox" },
  ],
  list: async ({ search, page: p }) => {
    const where: Prisma.AcademicYearWhereInput = search ? { label: contains(search) } : {};
    const [total, rows] = await Promise.all([prisma.academicYear.count({ where }), prisma.academicYear.findMany({ where, orderBy: { startDate: "desc" }, ...page(p) })]);
    return { total, rows: rows.map((y) => ({ id: y.id, cells: [y.label, fmtDate(y.startDate), fmtDate(y.endDate), y.isCurrent ? "Yes" : "No"] })) };
  },
  load: async (id) => {
    const y = await prisma.academicYear.findUnique({ where: { id } });
    return y && { label: y.label, startDate: iso(y.startDate), endDate: iso(y.endDate), isCurrent: y.isCurrent };
  },
  create: (d) =>
    prisma.$transaction(async (tx) => {
      if (d.isCurrent) await tx.academicYear.updateMany({ data: { isCurrent: false } });
      await tx.academicYear.create({ data: { label: d.label, startDate: d.startDate, endDate: d.endDate, isCurrent: d.isCurrent } });
    }),
  update: (id, d) =>
    prisma.$transaction(async (tx) => {
      if (d.isCurrent) await tx.academicYear.updateMany({ where: { id: { not: id } }, data: { isCurrent: false } });
      await tx.academicYear.update({ where: { id }, data: { label: d.label, startDate: d.startDate, endDate: d.endDate, isCurrent: d.isCurrent } });
    }),
  remove: (id) => prisma.academicYear.delete({ where: { id } }),
});

const announcements = define({
  key: "announcements", title: "Announcements", singular: "Announcement", description: "Notices for everyone, teachers or students.",
  columns: ["Title", "Audience", "Published", "Author"], searchHint: "Search by title",
  schema: announcementSchema,
  fields: async () => [
    text("title", "Title", { wide: true }),
    text("audience", "Audience", { type: "select", options: [{ value: "ALL", label: "Everyone" }, { value: "TEACHERS", label: "Teachers only" }, { value: "STUDENTS", label: "Students only" }] }),
    text("body", "Message", { type: "textarea", wide: true }),
  ],
  list: async ({ search, page: p }) => {
    const where: Prisma.AnnouncementWhereInput = search ? { title: contains(search) } : {};
    const [total, rows] = await Promise.all([
      prisma.announcement.count({ where }),
      prisma.announcement.findMany({ where, orderBy: { publishedAt: "desc" }, ...page(p), include: { author: { select: { name: true } } } }),
    ]);
    return { total, rows: rows.map((a) => ({ id: a.id, cells: [a.title, a.audience === "ALL" ? "Everyone" : a.audience === "TEACHERS" ? "Teachers" : "Students", fmtDate(a.publishedAt), a.author.name] })) };
  },
  load: async (id) => {
    const a = await prisma.announcement.findUnique({ where: { id } });
    return a && { title: a.title, body: a.body, audience: a.audience };
  },
  create: (d, uid) => prisma.announcement.create({ data: { title: d.title, body: d.body, audience: d.audience, authorId: uid } }),
  update: (id, d) => prisma.announcement.update({ where: { id }, data: { title: d.title, body: d.body, audience: d.audience } }),
  remove: (id) => prisma.announcement.delete({ where: { id } }),
});

const timetable = define({
  key: "timetable", title: "Timetable", singular: "Timetable slot", description: "Weekly schedule for every class and subject.",
  columns: ["Class and subject", "Day", "Time", "Room"], searchHint: "Search by subject",
  schema: timetableSchema,
  fields: async () => [
    text("classSubjectId", "Class and subject", { type: "select", options: await classSubjectOptions(), wide: true }),
    text("dayOfWeek", "Day", { type: "select", options: WEEKDAYS.map((d) => ({ value: d, label: d[0] + d.slice(1).toLowerCase() })) }),
    { name: "room", label: "Room" },
    text("startTime", "Start time", { type: "time" }), text("endTime", "End time", { type: "time" }),
  ],
  list: async ({ search, page: p }) => {
    const where: Prisma.TimetableWhereInput = search ? { classSubject: { subject: { name: contains(search) } } } : {};
    const [total, rows] = await Promise.all([
      prisma.timetable.count({ where }),
      prisma.timetable.findMany({
        where, orderBy: [{ dayOfWeek: "asc" }, { startTime: "asc" }], ...page(p),
        include: { classSubject: { include: { class: { select: { name: true, section: true } }, subject: { select: { name: true } } } } },
      }),
    ]);
    return { total, rows: rows.map((t) => ({ id: t.id, cells: [`${classLabel(t.classSubject.class)} · ${t.classSubject.subject.name}`, t.dayOfWeek[0] + t.dayOfWeek.slice(1).toLowerCase(), `${t.startTime} - ${t.endTime}`, t.room ?? "-"] })) };
  },
  load: async (id) => {
    const t = await prisma.timetable.findUnique({ where: { id } });
    return t && { classSubjectId: t.classSubjectId, dayOfWeek: t.dayOfWeek, startTime: t.startTime, endTime: t.endTime, room: t.room ?? "" };
  },
  create: (d) => prisma.timetable.create({ data: { classSubjectId: d.classSubjectId, dayOfWeek: d.dayOfWeek, startTime: d.startTime, endTime: d.endTime, room: d.room ?? null } }),
  update: (id, d) => prisma.timetable.update({ where: { id }, data: { classSubjectId: d.classSubjectId, dayOfWeek: d.dayOfWeek, startTime: d.startTime, endTime: d.endTime, room: d.room ?? null } }),
  remove: (id) => prisma.timetable.delete({ where: { id } }),
});

const examinations = define({
  key: "examinations", title: "Examinations", singular: "Examination", description: "Schedule exams and open them to enter marks.",
  columns: ["Examination", "Class and subject", "Date", "Max / pass marks", "Results"], searchHint: "Search by exam name",
  schema: examinationSchema,
  fields: async () => [
    text("name", "Examination name", { wide: true }),
    text("classSubjectId", "Class and subject", { type: "select", options: await classSubjectOptions(), wide: true }),
    text("examDate", "Exam date", { type: "date" }),
    text("maxMarks", "Maximum marks", { type: "number", step: "1" }),
    text("passMarks", "Passing marks", { type: "number", step: "1" }),
  ],
  list: async ({ search, page: p }) => {
    const where: Prisma.ExaminationWhereInput = search ? { name: contains(search) } : {};
    const [total, rows] = await Promise.all([
      prisma.examination.count({ where }),
      prisma.examination.findMany({
        where, orderBy: { examDate: "desc" }, ...page(p),
        include: { classSubject: { include: { class: { select: { name: true, section: true } }, subject: { select: { name: true } } } }, _count: { select: { results: true } } },
      }),
    ]);
    return { total, rows: rows.map((e) => ({ id: e.id, cells: [e.name, `${classLabel(e.classSubject.class)} · ${e.classSubject.subject.name}`, fmtDate(e.examDate), `${e.maxMarks} / ${e.passMarks}`, `${e._count.results} entered`] })) };
  },
  load: async (id) => {
    const e = await prisma.examination.findUnique({ where: { id } });
    return e && { name: e.name, classSubjectId: e.classSubjectId, examDate: iso(e.examDate), maxMarks: String(e.maxMarks), passMarks: String(e.passMarks) };
  },
  create: (d, uid) => prisma.examination.create({ data: { name: d.name, classSubjectId: d.classSubjectId, examDate: d.examDate, maxMarks: d.maxMarks, passMarks: d.passMarks, createdById: uid } }),
  update: (id, d) => prisma.examination.update({ where: { id }, data: { name: d.name, classSubjectId: d.classSubjectId, examDate: d.examDate, maxMarks: d.maxMarks, passMarks: d.passMarks } }),
  remove: (id) => prisma.examination.delete({ where: { id } }),
  rowActions: (id) => [{ label: "Marks", href: `/admin/results?examId=${id}` }],
});

const feeStructures = define({
  key: "fee-structures", title: "Fee structures", singular: "Fee structure", description: "Define fees, then assign them to students from the Fees page.",
  columns: ["Name", "Amount", "Academic year", "Course", "Assigned to"], searchHint: "Search by name",
  schema: feeStructureSchema,
  fields: async () => [
    text("name", "Fee name", { placeholder: "Tuition Fee" }),
    text("amount", "Amount", { type: "number", step: "0.01" }),
    text("academicYearId", "Academic year", { type: "select", options: await yearOptions() }),
    { name: "courseId", label: "Course (optional)", type: "select", options: await courseOptions() },
    { name: "description", label: "Description", type: "textarea", wide: true },
  ],
  list: async ({ search, page: p }) => {
    const where: Prisma.FeeStructureWhereInput = search ? { name: contains(search) } : {};
    const [total, rows] = await Promise.all([
      prisma.feeStructure.count({ where }),
      prisma.feeStructure.findMany({ where, orderBy: { name: "asc" }, ...page(p), include: { academicYear: { select: { label: true } }, course: { select: { name: true } }, _count: { select: { fees: true } } } }),
    ]);
    return { total, rows: rows.map((f) => ({ id: f.id, cells: [f.name, toNumber(f.amount).toFixed(2), f.academicYear.label, f.course?.name ?? "All", `${f._count.fees} students`] })) };
  },
  load: async (id) => {
    const f = await prisma.feeStructure.findUnique({ where: { id } });
    return f && { name: f.name, amount: toNumber(f.amount).toFixed(2), academicYearId: f.academicYearId, courseId: f.courseId ?? "", description: f.description ?? "" };
  },
  create: (d) => prisma.feeStructure.create({ data: { name: d.name, amount: d.amount, academicYearId: d.academicYearId, courseId: d.courseId ?? null, description: d.description ?? null } }),
  update: (id, d) => prisma.feeStructure.update({ where: { id }, data: { name: d.name, amount: d.amount, academicYearId: d.academicYearId, courseId: d.courseId ?? null, description: d.description ?? null } }),
  remove: (id) => prisma.feeStructure.delete({ where: { id } }),
});

const registry: Record<string, Resource> = Object.fromEntries(
  [departments, courses, classes, subjects, academicYears, announcements, timetable, examinations, feeStructures].map((r) => [r.key, r]),
);

export const getResource = (key: string) => registry[key] ?? null;
