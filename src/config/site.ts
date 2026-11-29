export const siteConfig = {
  name: "EduManage",
  tagline: "Smarter Education Management. Better Student Outcomes.",
  description:
    "Manage students, teachers, attendance, examinations and academic records from one intelligent platform.",
  url: process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
  contactEmail: process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "contact@your-domain.com",
};

export const landingNav = [
  { label: "Home", href: "#home" },
  { label: "Features", href: "#features" },
  { label: "Solutions", href: "#solutions" },
  { label: "About", href: "#about" },
  { label: "Contact", href: "#contact" },
];
