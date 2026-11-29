import { Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { siteConfig } from "@/config/site";
import { SectionHeading } from "./section-heading";

export function Contact() {
  return (
    <section id="contact" className="container pb-20 sm:pb-24">
      <SectionHeading eyebrow="Contact" title="Get in touch" description="Questions about EduManage or getting your institution set up? We would be glad to help." />
      <Card className="mx-auto flex max-w-xl flex-col items-center p-8 text-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-accent text-accent-foreground">
          <Mail className="h-6 w-6" aria-hidden />
        </span>
        <p className="mt-4 text-sm text-muted-foreground">Email us at</p>
        <p className="mt-1 font-semibold">{siteConfig.contactEmail}</p>
        <Button asChild className="mt-6">
          <a href={`mailto:${siteConfig.contactEmail}`}>Send an email</a>
        </Button>
      </Card>
    </section>
  );
}
