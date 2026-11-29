import type { Metadata } from "next";
import Link from "next/link";
import { CalendarDays, ChevronRight, Wallet } from "lucide-react";
import { changePasswordAction } from "@/actions/account";
import { ResourceForm } from "@/components/admin/resource-form";
import { PageHeader } from "@/components/shared/page-header";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { requirePageRole } from "@/lib/auth-guards";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Settings" };

export default async function SettingsPage() {
  const user = await requirePageRole("ADMIN");
  const year = await prisma.academicYear.findFirst({ where: { isCurrent: true }, select: { label: true } });

  return (
    <>
      <PageHeader title="Settings" description="Your account and institution settings." breadcrumbs={[{ label: "Admin", href: "/admin/dashboard" }, { label: "Settings" }]} />
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-6">
          <h2 className="font-semibold">Account</h2>
          <dl className="mt-4 space-y-3 text-sm">
            <div className="flex justify-between"><dt className="text-muted-foreground">Name</dt><dd className="font-medium">{user.name}</dd></div>
            <div className="flex justify-between"><dt className="text-muted-foreground">Email</dt><dd className="font-medium">{user.email}</dd></div>
            <div className="flex justify-between"><dt className="text-muted-foreground">Role</dt><dd><Badge>Administrator</Badge></dd></div>
            <div className="flex justify-between"><dt className="text-muted-foreground">Current academic year</dt><dd className="font-medium">{year?.label ?? "Not set"}</dd></div>
          </dl>
          <div className="mt-6 space-y-2">
            <Link href="/admin/academic-years" className="flex items-center justify-between rounded-[10px] border p-3 text-sm font-medium hover:bg-accent"><span className="flex items-center gap-2"><CalendarDays className="h-4 w-4" aria-hidden /> Academic years</span><ChevronRight className="h-4 w-4" aria-hidden /></Link>
            <Link href="/admin/fee-structures" className="flex items-center justify-between rounded-[10px] border p-3 text-sm font-medium hover:bg-accent"><span className="flex items-center gap-2"><Wallet className="h-4 w-4" aria-hidden /> Fee structures</span><ChevronRight className="h-4 w-4" aria-hidden /></Link>
          </div>
        </Card>
        <Card className="p-6">
          <h2 className="mb-4 font-semibold">Change password</h2>
          <ResourceForm
            fields={[
              { name: "currentPassword", label: "Current password", type: "password", required: true, wide: true },
              { name: "newPassword", label: "New password", type: "password", required: true, hint: "At least 8 characters.", wide: true },
              { name: "confirmPassword", label: "Confirm new password", type: "password", required: true, wide: true },
            ]}
            action={changePasswordAction}
            submitLabel="Update password"
          />
        </Card>
      </div>
    </>
  );
}
