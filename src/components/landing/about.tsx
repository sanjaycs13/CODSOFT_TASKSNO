import { Reveal } from "./reveal";
import { SectionHeading } from "./section-heading";

export function About() {
  return (
    <section id="about" className="container py-20 sm:py-24">
      <SectionHeading eyebrow="About EduManage" title="One platform for the whole institution" />
      <Reveal>
        <p className="mx-auto max-w-3xl text-center text-lg leading-relaxed text-muted-foreground">
          EduManage brings administrators, teachers and students onto a single system. Records that used to live in separate spreadsheets and paper registers are
          kept together, so everyone works from the same accurate information and each person sees only what their role allows.
        </p>
      </Reveal>
    </section>
  );
}
