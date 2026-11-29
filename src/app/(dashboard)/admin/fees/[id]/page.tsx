import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { recordPaymentAction } from "@/actions/fees";
import { DataTable } from "@/components/admin/data-table";
import { ResourceForm } from "@/components/admin/resource-form";
import { PageHeader } from "@/components/shared/page-header";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { requirePageRole } from "@/lib/auth-guards";
import { fmtDate, todayISO, toNumber } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { formatCurrency } from "@/lib/utils";

export const metadata: Metadata = { title: "Fee details" };

const METHODS = [
  { value: "CASH", label: "Cash" }, { value: "BANK_TRANSFER", label: "Bank transfer" }, { value: "CARD", label: "Card" },
  { value: "UPI", label: "UPI" }, { value: "CHEQUE", label: "Cheque" }, { value: "OTHER", label: "Other" },
];

export default async function FeeDetailPage({ params }: { params: Promise<{ id: string }> }) {
  await requirePageRole("ADMIN");
  const { id } = await params;
  const fee = await prisma.fee.findUnique({
    where: { id },
    include: {
      student: { select: { id: true, studentCode: true, user: { select: { name: true } } } },
      feeStructure: { select: { name: true } },
      payments: { orderBy: { paidAt: "desc" }, include: { recordedBy: { select: { name: true } } } },
    },
  });
  if (!fee) notFound();

  const amount = toNumber(fee.amount);
  const paid = fee.payments.reduce((s, p) => s + toNumber(p.amount), 0);
  const balance = Math.max(0, Math.round((amount - paid) * 100) / 100);

  return (
    <>
      <PageHeader title={fee.feeStructure.name} description={`${fee.student.user.name} (${fee.student.studentCode})`}
        breadcrumbs={[{ label: "Admin", href: "/admin/dashboard" }, { label: "Fees & Payments", href: "/admin/fees" }, { label: "Details" }]} />
      <div className="grid gap-4 sm:grid-cols-4">
        {[["Amount", formatCurrency(amount)], ["Paid", formatCurrency(paid)], ["Balance", formatCurrency(balance)], ["Due date", fmtDate(fee.dueDate)]].map(([l, v]) => (
          <Card key={l} className="p-5"><p className="text-sm text-muted-foreground">{l}</p><p className="mt-1 text-xl font-bold">{v}</p></Card>
        ))}
      </div>
      <p className="mt-3 text-sm">Status: <Badge variant={fee.status === "PAID" ? "success" : fee.status === "PARTIAL" ? "warning" : "destructive"}>{fee.status.toLowerCase()}</Badge></p>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <h2 className="mb-3 font-semibold">Payment history</h2>
          <DataTable columns={["Date", "Amount", "Method", "Reference", "Recorded by"]} emptyTitle="No payments recorded"
            rows={fee.payments.map((p) => ({ id: p.id, cells: [fmtDate(p.paidAt), formatCurrency(toNumber(p.amount)), p.method.replace("_", " ").toLowerCase(), p.referenceNumber ?? "-", p.recordedBy.name] }))} />
        </div>
        <Card className="h-fit p-6">
          <h2 className="mb-1 font-semibold">Record payment</h2>
          <p className="mb-4 text-sm text-muted-foreground">Manual entry. No online payment gateway is connected.</p>
          {balance <= 0 ? (
            <p className="rounded-[10px] bg-success/10 px-3.5 py-3 text-sm text-success">This fee is fully paid.</p>
          ) : (
            <ResourceForm
              fields={[
                { name: "amount", label: "Amount", type: "number", step: "0.01", required: true, hint: `Outstanding: ${formatCurrency(balance)}`, wide: true },
                { name: "paidAt", label: "Payment date", type: "date", required: true, wide: true },
                { name: "method", label: "Payment method", type: "select", required: true, options: METHODS, wide: true },
                { name: "referenceNumber", label: "Transaction / reference number", wide: true },
                { name: "notes", label: "Notes", type: "textarea" },
              ]}
              action={recordPaymentAction.bind(null, id)}
              defaults={{ paidAt: todayISO(), amount: balance.toFixed(2) }}
              submitLabel="Record payment"
            />
          )}
        </Card>
      </div>
    </>
  );
}
