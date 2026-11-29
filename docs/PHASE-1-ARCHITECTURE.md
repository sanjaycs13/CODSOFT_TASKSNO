# Phase 1: Architecture

- One Next.js 15 app (App Router, TypeScript). UI and REST API live together; API handlers are Route Handlers under `src/app/api`.
- Server flow: Route Handler -> auth/role guard -> Zod validation -> service -> Prisma -> PostgreSQL.
- Auth: Auth.js v5 credentials login, JWT cookie sessions, bcryptjs hashes. The role is read from the database.
- Authorization in three places: `middleware.ts`, each role layout, and every API handler (`requireApiRole`).
- API responses use one envelope: `{ success, data }` or `{ success: false, error }`.
- Payments are recorded manually; a gateway is only a reserved, optional configuration.

## Data model (prisma/schema.prisma)
User, Student, Teacher, Department, Course, AcademicYear, Class, Subject, ClassSubject (teacher assignment),
Enrollment (student class per year), Attendance (unique per student per date), Examination, ExamResult,
FeeStructure, Fee, Payment, Announcement, Timetable, AuditLog.

## Folder layout
- `prisma/` schema and seed
- `src/app/` routes: landing, (auth) login, (dashboard)/admin|teacher|student, api
- `src/components/` ui, layout, landing, auth, shared
- `src/lib/` prisma client, utils, auth guards, API helpers, rate limit
- `src/validations/`, `src/actions/`, `src/config/`, `src/hooks/`, `src/types/`
