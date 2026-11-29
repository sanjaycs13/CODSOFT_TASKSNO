import { BarChart3, CalendarCheck, CalendarDays, ClipboardList, GraduationCap, Megaphone, ShieldCheck, Users, Wallet } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Reveal } from "./reveal";
import { SectionHeading } from "./section-heading";

const features = [
  { icon: GraduationCap, title: "Student management", text: "Profiles, guardians, enrolment and complete academic history in one place." },
  { icon: Users, title: "Teacher management", text: "Assign subjects and classes and see each teacher’s responsibilities clearly." },
  { icon: CalendarCheck, title: "Attendance tracking", text: "Mark daily attendance in seconds with automatic percentages and history." },
  { icon: ClipboardList, title: "Examination management", text: "Schedule exams, record marks and calculate grades with validation built in." },
  { icon: Wallet, title: "Fee management", text: "Fee structures, manual payment records and outstanding balance reports." },
  { icon: CalendarDays, title: "Timetables", text: "Weekly schedules for every class, visible to teachers and students." },
  { icon: Megaphone, title: "Announcements", text: "Share notices with everyone, or just teachers or students." },
  { icon: BarChart3, title: "Reports and analytics", text: "Enrolment, attendance, performance and fee insights with filters." },
  { icon: ShieldCheck, title: "Secure by design", text: "Roles are enforced on the server, so people only see what they should." },
];

export function Features() {
  return (
    <section id="features" className="container py-20 sm:py-24">
      <SectionHeading eyebrow="Features" title="Everything your institution needs" description="One platform for every academic and administrative workflow." />
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {features.map((f, i) => (
          <Reveal key={f.title} delay={(i % 3) * 0.06}>
            <Card className="h-full p-6 transition-all duration-200 hover:-translate-y-1 hover:shadow-lift">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent text-accent-foreground">
                <f.icon className="h-5 w-5" aria-hidden />
              </span>
              <h3 className="mt-4 text-lg font-semibold">{f.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{f.text}</p>
            </Card>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
