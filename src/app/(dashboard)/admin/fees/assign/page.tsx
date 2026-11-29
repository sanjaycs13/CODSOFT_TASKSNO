import type { Metadata } from "next";
import { assignFeesAction } from "@/actions/fees";
import { ResourceForm } from "@/components/admin/resource-form";
import { SubNav } from "@/components/admin/sub-nav";
import { PageHeader } from "@/components/shared/page-header";
import { Card } from "@/components/ui/card";
import { classOptions } from "@/lib/admin-resources";
import { requirePageRole } from "@/lib/auth-guards";
import { FEE_TABS } from "@/lib/fee-tabs";
import { toNumber } from "@/lib/format";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Assign fees" };

export default async function AssignFeesPage() {
  await requirePageRole("ADMIN");
  const [structures, classes] = await Promise.all([
    prisma.feeStructure.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true, amount: true, academicYear: { select: { label: true } } } }),
    classOptions(),
  ]);
  return (
    <>
      <PageHeader title="Assign fees" description="Give a fee structure to all students in a class, or to every student." breadcrumbs={[{ label: "Admin", href: "/admin/dashboard" }, { label: "Fees & Payments", href: "/admin/fees" }, { label: "Assign" }]} />
      <SubNav items={FEE_TABS} />
      <Card className="max-w-2xl p-6">
        {structures.length === 0 ? (
          <p className="text-sm text-muted-foreground">Create a fee structure first from the Fee structures tab.</p>
        ) : (
          <ResourceForm
            fields={[
              { name: "feeStructureId", label: "Fee structure", type: "select", required: true, wide: true, options: structures.map((s) => ({ value: s.id, label: `${s.name} - ${toNumber(s.amount).toFixed(2)} (${s.academicYear.label})` })) },
              { name: "target", label: "Assign to", type: "select", required: true, wide: true, options: [{ value: "ALL", label: "All students" }, ...classes] },
              { name: "dueDate", label: "Due date", type: "date", required: true },
            ]}
            action={assignFeesAction}
            submitLabel="Assign fee"
          />
        )}
      </Card>
    </>
  );
}
