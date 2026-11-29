/**
 * EduManage seed script (LOCAL DEVELOPMENT ONLY).
 * Safe to re-run: every record is upserted on a unique key or fixed id.
 * Run with: npm run db:seed
 */
import {
  AnnouncementAudience,
  AttendanceStatus,
  FeeStatus,
  Gender,
  PaymentMethod,
  PrismaClient,
  Role,
  Weekday,
} from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const ADMIN_PASSWORD = process.env.SEED_ADMIN_PASSWORD ?? "Admin@12345";
const TEACHER_PASSWORD = process.env.SEED_TEACHER_PASSWORD ?? "Teacher@12345";
const STUDENT_PASSWORD = process.env.SEED_STUDENT_PASSWORD ?? "Student@12345";

const utc = (y: number, m: number, d: number) => new Date(Date.UTC(y, m - 1, d));
const today = () => {
  const n = new Date();
  return new Date(Date.UTC(n.getUTCFullYear(), n.getUTCMonth(), n.getUTCDate()));
};
const addDays = (d: Date, n: number) => new Date(d.getTime() + n * 86_400_000);

async function main() {
  console.log("Seeding EduManage...");
  const [adminHash, teacherHash, studentHash] = await Promise.all([
    bcrypt.hash(ADMIN_PASSWORD, 12),
    bcrypt.hash(TEACHER_PASSWORD, 12),
    bcrypt.hash(STUDENT_PASSWORD, 12),
  ]);

  // ── Admin ──
  const admin = await prisma.user.upsert({
    where: { email: "admin@edumanage.test" },
    update: { name: "System Admin" },
    create: { email: "admin@edumanage.test", name: "System Admin", role: Role.ADMIN, passwordHash: adminHash },
  });

  // ── Departments ──
  const science = await prisma.department.upsert({
    where: { code: "SCI" },
    update: {},
    create: { name: "Science", code: "SCI", description: "Mathematics and natural sciences" },
  });
  const humanities = await prisma.department.upsert({
    where: { code: "HUM" },
    update: {},
    create: { name: "Humanities", code: "HUM", description: "Languages and social studies" },
  });

  // ── Courses ──
  const sciCourse = await prisma.course.upsert({
    where: { code: "SCI-SEC" },
    update: {},
    create: { name: "Secondary Science", code: "SCI-SEC", durationYears: 2, departmentId: science.id },
  });
  const humCourse = await prisma.course.upsert({
    where: { code: "HUM-SEC" },
    update: {},
    create: { name: "Secondary Humanities", code: "HUM-SEC", durationYears: 2, departmentId: humanities.id },
  });

  // ── Academic year ──
  const year = await prisma.academicYear.upsert({
    where: { label: "2026-2027" },
    update: { isCurrent: true },
    create: { label: "2026-2027", startDate: utc(2026, 6, 1), endDate: utc(2027, 3, 31), isCurrent: true },
  });

  // ── Classes ──
  const classA = await prisma.class.upsert({
    where: { name_section_academicYearId: { name: "10", section: "A", academicYearId: year.id } },
    update: {},
    create: { name: "10", section: "A", capacity: 40, courseId: sciCourse.id, academicYearId: year.id },
  });
  const classB = await prisma.class.upsert({
    where: { name_section_academicYearId: { name: "10", section: "B", academicYearId: year.id } },
    update: {},
    create: { name: "10", section: "B", capacity: 40, courseId: humCourse.id, academicYearId: year.id },
  });

  // ── Subjects ──
  const subjectDefs = [
    { code: "MATH10", name: "Mathematics", dept: science.id },
    { code: "PHY10", name: "Physics", dept: science.id },
    { code: "ENG10", name: "English", dept: humanities.id },
    { code: "HIS10", name: "History", dept: humanities.id },
  ];
  const subjects: Record<string, { id: string }> = {};
  for (const s of subjectDefs) {
    subjects[s.code] = await prisma.subject.upsert({
      where: { code: s.code },
      update: {},
      create: { code: s.code, name: s.name, departmentId: s.dept },
    });
  }

  // ── Teachers ──
  const teacherDefs = [
    { email: "priya.nayak@edumanage.test", name: "Priya Nayak", code: "TCH-001", dept: science.id, qual: "M.Sc. Mathematics" },
    { email: "sanjay.bhat@edumanage.test", name: "Sanjay Bhat", code: "TCH-002", dept: humanities.id, qual: "M.A. English" },
  ];
  const teachers: { id: string; userId: string }[] = [];
  for (const t of teacherDefs) {
    const user = await prisma.user.upsert({
      where: { email: t.email },
      update: { name: t.name },
      create: { email: t.email, name: t.name, role: Role.TEACHER, passwordHash: teacherHash },
    });
    const teacher = await prisma.teacher.upsert({
      where: { userId: user.id },
      update: {},
      create: {
        userId: user.id,
        employeeCode: t.code,
        departmentId: t.dept,
        qualification: t.qual,
        joinedAt: utc(2022, 6, 15),
        phone: "+91 90000 00000",
      },
    });
    teachers.push({ id: teacher.id, userId: user.id });
  }
  const [t1, t2] = teachers;

  // ── Class-subject assignments (teacher ↔ class ↔ subject) ──
  const csDefs = [
    { cls: classA, subject: "MATH10", teacher: t1 },
    { cls: classA, subject: "PHY10", teacher: t2 },
    { cls: classA, subject: "ENG10", teacher: t2 },
    { cls: classB, subject: "MATH10", teacher: t1 },
    { cls: classB, subject: "ENG10", teacher: t2 },
    { cls: classB, subject: "HIS10", teacher: t2 },
  ];
  const classSubjects: { id: string; classId: string; code: string; teacherUserId: string }[] = [];
  for (const d of csDefs) {
    const cs = await prisma.classSubject.upsert({
      where: { classId_subjectId: { classId: d.cls.id, subjectId: subjects[d.subject].id } },
      update: { teacherId: d.teacher.id },
      create: { classId: d.cls.id, subjectId: subjects[d.subject].id, teacherId: d.teacher.id },
    });
    classSubjects.push({ id: cs.id, classId: d.cls.id, code: d.subject, teacherUserId: d.teacher.userId });
  }

  // ── Students + enrollments ──
  const studentDefs = [
    { code: "STU-2026-001", name: "Aarav Shetty", email: "aarav.shetty@edumanage.test", gender: Gender.MALE, dob: utc(2010, 4, 12), guardian: "Rajesh Shetty", cls: classA, dept: science.id },
    { code: "STU-2026-002", name: "Diya Rao", email: "diya.rao@edumanage.test", gender: Gender.FEMALE, dob: utc(2010, 8, 3), guardian: "Meena Rao", cls: classA, dept: science.id },
    { code: "STU-2026-003", name: "Kabir Hegde", email: "kabir.hegde@edumanage.test", gender: Gender.MALE, dob: utc(2010, 1, 25), guardian: "Suresh Hegde", cls: classA, dept: science.id },
    { code: "STU-2026-004", name: "Nisha Kamath", email: "nisha.kamath@edumanage.test", gender: Gender.FEMALE, dob: utc(2010, 11, 9), guardian: "Anita Kamath", cls: classB, dept: humanities.id },
    { code: "STU-2026-005", name: "Rohan Pai", email: "rohan.pai@edumanage.test", gender: Gender.MALE, dob: utc(2010, 6, 30), guardian: "Vivek Pai", cls: classB, dept: humanities.id },
  ];
  const students: { id: string; code: string; classId: string; userId: string }[] = [];
  for (const [i, s] of studentDefs.entries()) {
    const user = await prisma.user.upsert({
      where: { email: s.email },
      update: { name: s.name },
      create: { email: s.email, name: s.name, role: Role.STUDENT, passwordHash: studentHash },
    });
    const student = await prisma.student.upsert({
      where: { userId: user.id },
      update: {},
      create: {
        userId: user.id,
        studentCode: s.code,
        dateOfBirth: s.dob,
        gender: s.gender,
        address: "12 Lake View Road, Mangaluru",
        guardianName: s.guardian,
        guardianPhone: `+91 98000 0000${i + 1}`,
        phone: null,
        admissionDate: utc(2026, 6, 1),
        departmentId: s.dept,
      },
    });
    await prisma.enrollment.upsert({
      where: { studentId_academicYearId: { studentId: student.id, academicYearId: year.id } },
      update: { classId: s.cls.id },
      create: { studentId: student.id, classId: s.cls.id, academicYearId: year.id, rollNumber: String(i + 1).padStart(2, "0") },
    });
    students.push({ id: student.id, code: s.code, classId: s.cls.id, userId: user.id });
  }

  // ── Attendance: last 10 days, weekdays only ──
  const statusPattern = [
    AttendanceStatus.PRESENT, AttendanceStatus.PRESENT, AttendanceStatus.PRESENT,
    AttendanceStatus.ABSENT, AttendanceStatus.PRESENT, AttendanceStatus.LEAVE, AttendanceStatus.PRESENT,
  ];
  const classTeacherUser: Record<string, string> = { [classA.id]: t1.userId, [classB.id]: t2.userId };
  for (let back = 0; back < 10; back++) {
    const date = addDays(today(), -back);
    const dow = date.getUTCDay();
    if (dow === 0 || dow === 6) continue;
    for (const [i, st] of students.entries()) {
      const status = statusPattern[(i * 3 + back) % statusPattern.length];
      await prisma.attendance.upsert({
        where: { studentId_date: { studentId: st.id, date } },
        update: {},
        create: { studentId: st.id, classId: st.classId, date, status, markedById: classTeacherUser[st.classId] },
      });
    }
  }

  // ── Examinations and results ──
  const examTemplates = [
    { tag: "midterm", name: "Mid-Term Examination", offset: -14, withResults: true },
    { tag: "unit2", name: "Unit Test 2", offset: 10, withResults: false },
  ];
  for (const cs of classSubjects) {
    for (const tpl of examTemplates) {
      const exam = await prisma.examination.upsert({
        where: { id: `seed-exam-${cs.id}-${tpl.tag}` },
        update: {},
        create: {
          id: `seed-exam-${cs.id}-${tpl.tag}`,
          name: tpl.name,
          classSubjectId: cs.id,
          examDate: addDays(today(), tpl.offset),
          maxMarks: 100,
          passMarks: 35,
          createdById: cs.teacherUserId,
        },
      });
      if (!tpl.withResults) continue;
      for (const [i, st] of students.filter((s) => s.classId === cs.classId).entries()) {
        const marks = 52 + ((i * 13 + cs.code.length * 7) % 44);
        await prisma.examResult.upsert({
          where: { examinationId_studentId: { examinationId: exam.id, studentId: st.id } },
          update: {},
          create: { examinationId: exam.id, studentId: st.id, marksObtained: String(marks), enteredById: cs.teacherUserId },
        });
      }
    }
  }

  // ── Fees and payments ──
  const tuition = await prisma.feeStructure.upsert({
    where: { name_academicYearId: { name: "Tuition Fee", academicYearId: year.id } },
    update: {},
    create: { name: "Tuition Fee", amount: "1200.00", academicYearId: year.id, description: "Annual tuition" },
  });
  const lab = await prisma.feeStructure.upsert({
    where: { name_academicYearId: { name: "Library and Lab Fee", academicYearId: year.id } },
    update: {},
    create: { name: "Library and Lab Fee", amount: "150.00", academicYearId: year.id, description: "Annual library and lab access" },
  });
  const due = utc(2026, 12, 15);
  for (const [i, st] of students.entries()) {
    const tuitionFee = await prisma.fee.upsert({
      where: { studentId_feeStructureId: { studentId: st.id, feeStructureId: tuition.id } },
      update: {},
      create: { studentId: st.id, feeStructureId: tuition.id, amount: "1200.00", dueDate: due },
    });
    await prisma.fee.upsert({
      where: { studentId_feeStructureId: { studentId: st.id, feeStructureId: lab.id } },
      update: {},
      create: { studentId: st.id, feeStructureId: lab.id, amount: "150.00", dueDate: due },
    });
    // i%3==0 pays in full, i%3==1 pays part, i%3==2 has not paid
    const paid = i % 3 === 0 ? 1200 : i % 3 === 1 ? 500 : 0;
    if (paid > 0) {
      await prisma.payment.upsert({
        where: { referenceNumber: `SEED-PAY-${st.code}-T1` },
        update: {},
        create: {
          feeId: tuitionFee.id,
          amount: String(paid),
          paidAt: utc(2026, 10, 5),
          method: i % 2 === 0 ? PaymentMethod.BANK_TRANSFER : PaymentMethod.CASH,
          referenceNumber: `SEED-PAY-${st.code}-T1`,
          recordedById: admin.id,
        },
      });
    }
    await prisma.fee.update({
      where: { id: tuitionFee.id },
      data: { status: paid === 0 ? FeeStatus.PENDING : paid >= 1200 ? FeeStatus.PAID : FeeStatus.PARTIAL },
    });
  }

  // ── Timetable: each class-subject meets Mon/Wed, staggered by hour ──
  for (const [k, cs] of classSubjects.entries()) {
    const hour = 9 + (k % 3);
    for (const day of [Weekday.MONDAY, Weekday.WEDNESDAY]) {
      const startTime = `${String(hour).padStart(2, "0")}:00`;
      await prisma.timetable.upsert({
        where: { classSubjectId_dayOfWeek_startTime: { classSubjectId: cs.id, dayOfWeek: day, startTime } },
        update: {},
        create: { classSubjectId: cs.id, dayOfWeek: day, startTime, endTime: `${String(hour + 1).padStart(2, "0")}:00`, room: `Room ${100 + k}` },
      });
    }
  }

  // ── Announcements ──
  const announcements = [
    { id: "seed-ann-1", title: "Mid-term results published", body: "Mid-term results are now available in your dashboard.", audience: AnnouncementAudience.ALL },
    { id: "seed-ann-2", title: "Staff meeting on Friday", body: "All teachers are requested to attend the staff meeting at 3 PM.", audience: AnnouncementAudience.TEACHERS },
    { id: "seed-ann-3", title: "Fee due date reminder", body: "Tuition fees are due on 15 December. Please check the Fees page.", audience: AnnouncementAudience.STUDENTS },
  ];
  for (const a of announcements) {
    await prisma.announcement.upsert({ where: { id: a.id }, update: {}, create: { ...a, authorId: admin.id } });
  }

  // ── Audit log (recent activity feed) ──
  const logs = [
    { id: "seed-log-1", action: "CREATE", entity: "Student", entityId: students[0].id },
    { id: "seed-log-2", action: "CREATE", entity: "Examination", entityId: null },
    { id: "seed-log-3", action: "RECORD_PAYMENT", entity: "Payment", entityId: null },
  ];
  for (const l of logs) {
    await prisma.auditLog.upsert({ where: { id: l.id }, update: {}, create: { ...l, actorId: admin.id } });
  }

  console.log("Seed complete: 1 admin, 2 teachers, 5 students.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
