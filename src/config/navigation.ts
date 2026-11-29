import {
  BarChart3, BookOpen, Building2, CalendarCheck, CalendarDays, ClipboardList, FileText,
  GraduationCap, LayoutDashboard, Layers, Megaphone, Settings, UserCircle, Users, Wallet, School, Library,
  type LucideIcon,
} from "lucide-react";
import type { Role } from "@/types";

export type NavItem = { label: string; href: string; icon: LucideIcon };

/** Sidebar navigation per role. The sidebar component (Phase 5-7) renders these; the server still enforces access. */
export const navigation: Record<Role, NavItem[]> = {
  ADMIN: [
    { label: "Overview", href: "/admin/dashboard", icon: LayoutDashboard },
    { label: "Students", href: "/admin/students", icon: GraduationCap },
    { label: "Teachers", href: "/admin/teachers", icon: Users },
    { label: "Departments", href: "/admin/departments", icon: Building2 },
    { label: "Courses", href: "/admin/courses", icon: BookOpen },
    { label: "Classes", href: "/admin/classes", icon: School },
    { label: "Subjects", href: "/admin/subjects", icon: Library },
    { label: "Attendance", href: "/admin/attendance", icon: CalendarCheck },
    { label: "Examinations", href: "/admin/examinations", icon: ClipboardList },
    { label: "Results", href: "/admin/results", icon: FileText },
    { label: "Fees & Payments", href: "/admin/fees", icon: Wallet },
    { label: "Timetable", href: "/admin/timetable", icon: CalendarDays },
    { label: "Announcements", href: "/admin/announcements", icon: Megaphone },
    { label: "Reports", href: "/admin/reports", icon: BarChart3 },
    { label: "Settings", href: "/admin/settings", icon: Settings },
  ],
  TEACHER: [
    { label: "Overview", href: "/teacher/dashboard", icon: LayoutDashboard },
    { label: "My Classes", href: "/teacher/classes", icon: School },
    { label: "My Students", href: "/teacher/students", icon: GraduationCap },
    { label: "Attendance", href: "/teacher/attendance", icon: CalendarCheck },
    { label: "Examinations", href: "/teacher/examinations", icon: ClipboardList },
    { label: "Enter Marks", href: "/teacher/marks", icon: Layers },
    { label: "Student Results", href: "/teacher/results", icon: FileText },
    { label: "Timetable", href: "/teacher/timetable", icon: CalendarDays },
    { label: "Announcements", href: "/teacher/announcements", icon: Megaphone },
    { label: "My Profile", href: "/teacher/profile", icon: UserCircle },
  ],
  STUDENT: [
    { label: "Overview", href: "/student/dashboard", icon: LayoutDashboard },
    { label: "My Profile", href: "/student/profile", icon: UserCircle },
    { label: "My Attendance", href: "/student/attendance", icon: CalendarCheck },
    { label: "Examination", href: "/student/examinations", icon: ClipboardList },
    { label: "Results", href: "/student/results", icon: FileText },
    { label: "Fees", href: "/student/fees", icon: Wallet },
    { label: "Timetable", href: "/student/timetable", icon: CalendarDays },
    { label: "Announcements", href: "/student/announcements", icon: Megaphone },
  ],
};
