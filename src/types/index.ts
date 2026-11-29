export type Role = "ADMIN" | "TEACHER" | "STUDENT";

export const DASHBOARD_PATH: Record<Role, string> = {
  ADMIN: "/admin/dashboard",
  TEACHER: "/teacher/dashboard",
  STUDENT: "/student/dashboard",
};
