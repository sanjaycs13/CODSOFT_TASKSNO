# EduManage: Education Management Platform

Next.js 15 + TypeScript + Tailwind CSS + Prisma + PostgreSQL + Auth.js.

## What is in this folder (Phases 1 to 5)

| Phase | Scope | Status |
|---|---|---|
| 1 | Architecture and plan (`docs/PHASE-1-ARCHITECTURE.md`) | Included |
| 2 | Foundation, design system, landing page | Included |
| 3 | PostgreSQL, Prisma schema, seed, environment | Included |
| 4 | Login, role-based access, protected routes, logout | Included |
| 5 | Full admin dashboard and modules | Included |
| 6 | Teacher dashboard and modules | Next |
| 7 | Student dashboard and modules | Planned |
| 8 | Reports polish, REST API wrappers, tests | Planned |

Later phases are added to THIS SAME folder. There is only one project folder.

## Run it on Windows (PowerShell)

Prerequisites: Node.js 20+ (`node -v`) and PostgreSQL (`psql --version`).

```powershell
# 1. Extract the zip to C:\projects (creates C:\projects\edumanage), then:
cd C:\projects\edumanage

# 2. Install packages
npm install

# 3. Create your environment file from the template
Copy-Item .env.example .env
#    Open .env in VS Code and set DATABASE_URL, AUTH_SECRET, NEXT_PUBLIC_CONTACT_EMAIL (see below)

# 4. Create the database (enter your postgres password when asked)
psql -U postgres -c "CREATE DATABASE edumanage;"

# 5. Create tables and load demo data
npx prisma migrate dev --name init
npm run db:seed

# 6. Start the app
npm run dev
```

Open http://localhost:3000 and click Login.

### .env values

```
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/edumanage?schema=public"
AUTH_SECRET="<generated value>"
NEXT_PUBLIC_CONTACT_EMAIL="your-email@example.com"
```

- The user in `DATABASE_URL` is `postgres`; the password is the one you set when installing PostgreSQL. Encode special characters (`@` becomes `%40`).
- Generate `AUTH_SECRET` in PowerShell:
  `$b=New-Object byte[] 32; [Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($b); [Convert]::ToBase64String($b)`

## Demo logins (local development only)

| Role | Email | Password | Opens |
|---|---|---|---|
| Admin | admin@edumanage.test | Admin@12345 | /admin/dashboard |
| Teacher | priya.nayak@edumanage.test | Teacher@12345 | /teacher/dashboard |
| Teacher | sanjay.bhat@edumanage.test | Teacher@12345 | /teacher/dashboard |
| Student | aarav.shetty@edumanage.test | Student@12345 | /student/dashboard |

Other students: diya.rao, kabir.hegde, nisha.kamath, rohan.pai (same domain, same student password).

## Commands

| Command | Purpose |
|---|---|
| `npm run dev` | Development server |
| `npm run build` / `npm start` | Production build and run |
| `npm run typecheck` / `npm run lint` | Checks |
| `npm run db:migrate` | Create/apply a migration |
| `npm run db:seed` | Reload demo data (safe to repeat) |
| `npm run db:studio` | Browse the database in the browser |
| `npm run db:reset` | Drop and rebuild the database (development only) |

## Authentication

- Auth.js credentials login, JWT cookie session. The role always comes from the database.
- `src/middleware.ts` blocks other roles' pages; each role layout re-checks the user in the database.
- API handlers use `requireApiRole(...)` from `src/lib/auth-guards.ts`.
- "Remember me" = 30 days, otherwise 8 hours. 5 failed logins per email block login for 15 minutes.
- Password reset by email is not implemented.

## Troubleshooting

- `P1000 Authentication failed`: the user or password in `DATABASE_URL` is wrong.
- `P1001 Can't reach database`: PostgreSQL service is not running (Windows Services, `postgresql-x64-18`).
- `npm error ENOENT package.json`: you are not inside `C:\projects\edumanage`.
- Changed `.env`? Stop the server (Ctrl+C) and run `npm run dev` again.

## Admin dashboard (Phase 5)

Sign in as the admin. The sidebar opens working pages for: Overview, Students, Teachers, Departments, Courses, Classes, Subjects,
Attendance, Examinations, Results, Fees & Payments, Timetable, Announcements, Reports and Settings.

- Students and Teachers: add, edit, view, delete (with confirmation), search, filters and pagination. Teachers can be assigned to a class and subject on their profile page.
- Departments, Courses, Classes, Subjects, Examinations, Timetable, Announcements, Academic years and Fee structures share one generic CRUD implementation (`src/lib/admin-resources.ts`).
- Attendance: choose class and date, mark Present/Absent/Leave, edit later, see history and percentages. One record per student per day (database constraint).
- Results: choose an examination and enter or update marks (validated against the maximum). Grades and percentages are calculated.
- Fees: structures, assign to a class or everyone, record manual payments (amount checked against the balance), payment history. No online payment gateway is connected.
- Reports: charts with class and date filters, plus a pending-payments table.
- Settings: change password; links to academic years and fee structures.

How it is built: pages are server components; changes go through server actions that re-check the admin role, validate with Zod and log to the activity feed.
REST route handlers for these modules are planned for Phase 8 as thin wrappers over the same logic.

After updating from Phase 4 run `npm install` once (a React 19 compatibility override for the charts library was added to `package.json`).
