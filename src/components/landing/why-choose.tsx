import { Layers, LockKeyhole, MonitorSmartphone, Sparkles } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Reveal } from "./reveal";
import { SectionHeading } from "./section-heading";

const reasons = [
  { icon: LockKeyhole, title: "Secure by design", text: "Hashed passwords, secure sessions and role checks on every server request." },
  { icon: Layers, title: "Built for every role", text: "Separate dashboards for administrators, teachers and students." },
  { icon: MonitorSmartphone, title: "Works everywhere", text: "Responsive layouts for desktop, tablet and mobile, with light and dark themes." },
  { icon: Sparkles, title: "Clear and modern", text: "A clean interface that is quick to learn and pleasant to use every day." },
];

export function WhyChoose() {
  return (
    <section className="border-y bg-muted/50 py-20 sm:py-24">
      <div className="container">
        <SectionHeading eyebrow="Why EduManage" title="Why choose EduManage?" />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {reasons.map((r, i) => (
            <Reveal key={r.title} delay={i * 0.06}>
              <Card className="h-full p-6">
                <r.icon className="h-6 w-6 text-primary" aria-hidden />
                <h3 className="mt-4 font-semibold">{r.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{r.text}</p>
              </Card>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
