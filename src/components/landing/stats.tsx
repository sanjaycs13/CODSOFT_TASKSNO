import { Reveal } from "./reveal";

const stats = [
  { value: "3", label: "Role-based dashboards" },
  { value: "11", label: "Integrated modules" },
  { value: "1", label: "Central academic record" },
  { value: "Any device", label: "Desktop, tablet and mobile" },
];

export function Stats() {
  return (
    <section aria-label="Platform at a glance" className="container -mt-8 relative z-10">
      <Reveal>
        <div className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border bg-border shadow-soft lg:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label} className="bg-card p-6 text-center">
              <p className="text-2xl font-bold text-primary sm:text-3xl">{s.value}</p>
              <p className="mt-1 text-sm text-muted-foreground">{s.label}</p>
            </div>
          ))}
        </div>
      </Reveal>
    </section>
  );
}
