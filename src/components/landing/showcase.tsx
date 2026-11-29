import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { Card } from "@/components/ui/card";
import { Reveal } from "./reveal";
import { SectionHeading } from "./section-heading";

type Tone = "success" | "warning" | "destructive" | "primary";
type Row = { left: string; sub: string; badge: string; tone: Tone };

const toneClass: Record<Tone, string> = {
  success: "bg-success/15 text-success",
  warning: "bg-warning/20 text-amber-700 dark:text-warning",
  destructive: "bg-destructive/15 text-destructive",
  primary: "bg-accent text-accent-foreground",
};

const items: { id: string; eyebrow: string; title: string; text: string; points: string[]; panel: string; rows: Row[] }[] = [
  {
    id: "students", eyebrow: "Student management", title: "Every student record, always up to date",
    text: "Search, filter and manage student profiles, guardians and class assignments without spreadsheets.",
    points: ["Searchable, filterable student list", "Guardian and contact details", "Class and academic year assignment"],
    panel: "Students",
    rows: [
      { left: "Aarav Shetty", sub: "STU-2026-001 · Class 10-A", badge: "Active", tone: "success" },
      { left: "Diya Rao", sub: "STU-2026-002 · Class 10-A", badge: "Active", tone: "success" },
      { left: "Rohan Pai", sub: "STU-2026-005 · Class 10-B", badge: "Fee pending", tone: "warning" },
    ],
  },
  {
    id: "teachers", eyebrow: "Teacher management", title: "Clear assignments for every teacher",
    text: "Link teachers to the subjects and classes they teach, and limit their access to exactly that.",
    points: ["Subject and class assignment", "Teachers see only their own classes", "Profile and department details"],
    panel: "Teachers",
    rows: [
      { left: "Priya Nayak", sub: "Mathematics · 2 classes", badge: "Science", tone: "primary" },
      { left: "Sanjay Bhat", sub: "English, History · 2 classes", badge: "Humanities", tone: "primary" },
    ],
  },
  {
    id: "attendance", eyebrow: "Attendance tracking", title: "Daily attendance in under a minute",
    text: "Mark present, absent or leave per class, with duplicate protection and an audit trail for edits.",
    points: ["One record per student per day", "Edit history with who changed what", "Automatic attendance percentages"],
    panel: "Class 10-A attendance",
    rows: [
      { left: "Aarav Shetty", sub: "Today", badge: "Present", tone: "success" },
      { left: "Kabir Hegde", sub: "Today", badge: "Absent", tone: "destructive" },
      { left: "Nisha Kamath", sub: "Today", badge: "Leave", tone: "warning" },
    ],
  },
  {
    id: "exams", eyebrow: "Examination management", title: "From exam schedule to final grade",
    text: "Create exams, enter marks with validation against the maximum, and let grades calculate themselves.",
    points: ["Maximum and passing marks", "Automatic percentage and grade", "Students see only their own results"],
    panel: "Mid-Term Mathematics",
    rows: [
      { left: "Aarav Shetty", sub: "88 / 100 · 88%", badge: "Grade A", tone: "success" },
      { left: "Diya Rao", sub: "74 / 100 · 74%", badge: "Grade B", tone: "primary" },
      { left: "Kabir Hegde", sub: "31 / 100 · 31%", badge: "Fail", tone: "destructive" },
    ],
  },
  {
    id: "fees", eyebrow: "Fee management", title: "Know who has paid and who has not",
    text: "Assign fees, record payments manually and keep a clean history with paid, partial and pending status.",
    points: ["Fee structures and due dates", "Payment method and reference number", "Outstanding fee reports"],
    panel: "Tuition fee",
    rows: [
      { left: "Aarav Shetty", sub: "$1,200 of $1,200", badge: "Paid", tone: "success" },
      { left: "Diya Rao", sub: "$500 of $1,200", badge: "Partial", tone: "warning" },
      { left: "Kabir Hegde", sub: "$0 of $1,200", badge: "Pending", tone: "destructive" },
    ],
  },
];

function Panel({ title, rows }: { title: string; rows: Row[] }) {
  return (
    <Card className="p-5" role="img" aria-label={`Illustration of the ${title} screen with sample data`}>
      <p className="mb-3 text-sm font-semibold">{title}</p>
      <div className="divide-y">
        {rows.map((r) => (
          <div key={r.left} className="flex items-center justify-between gap-3 py-3">
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{r.left}</p>
              <p className="truncate text-xs text-muted-foreground">{r.sub}</p>
            </div>
            <span className={cn("shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold", toneClass[r.tone])}>{r.badge}</span>
          </div>
        ))}
      </div>
      <p className="mt-2 text-xs text-muted-foreground">Sample data</p>
    </Card>
  );
}

function Analytics() {
  const h = [40, 58, 50, 72, 66, 90, 78];
  return (
    <Card className="p-5" role="img" aria-label="Illustration of the analytics screen with sample data">
      <p className="mb-4 text-sm font-semibold">Attendance and performance</p>
      <div className="flex h-40 items-end gap-3 border-b">
        {h.map((v, i) => (
          <div key={i} className="flex flex-1 items-end gap-1">
            <div className="flex-1 rounded-t bg-primary" style={{ height: `${v}%` }} />
            <div className="flex-1 rounded-t bg-primary/30" style={{ height: `${Math.max(v - 18, 20)}%` }} />
          </div>
        ))}
      </div>
      <p className="mt-3 text-xs text-muted-foreground">Sample data</p>
    </Card>
  );
}

export function Showcase() {
  const all = [
    ...items.map((it) => ({ ...it, visual: <Panel title={it.panel} rows={it.rows} /> })),
    {
      id: "reports", eyebrow: "Analytics and reporting", title: "Decisions backed by real numbers",
      text: "Enrolment, attendance, exam performance and fee collection reports with date and class filters.",
      points: ["Interactive charts", "Date and class filters", "Outstanding payment reports"],
      visual: <Analytics />,
    },
  ];

  return (
    <section id="solutions" className="border-y bg-muted/50 py-20 sm:py-24">
      <div className="container">
        <SectionHeading eyebrow="Solutions" title="Built around how schools actually work" description="Dedicated tools for each part of academic life." />
        <div className="space-y-20">
          {all.map((s, i) => (
            <Reveal key={s.id}>
              <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
                <div className={cn(i % 2 === 1 && "lg:order-2")}>
                  <p className="text-sm font-semibold uppercase tracking-wider text-primary">{s.eyebrow}</p>
                  <h3 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">{s.title}</h3>
                  <p className="mt-3 text-muted-foreground">{s.text}</p>
                  <ul className="mt-5 space-y-2.5">
                    {s.points.map((p) => (
                      <li key={p} className="flex items-start gap-2.5 text-sm">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden />
                        {p}
                      </li>
                    ))}
                  </ul>
                </div>
                {s.visual}
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
