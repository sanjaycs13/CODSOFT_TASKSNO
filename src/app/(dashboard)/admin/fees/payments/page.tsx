import type { Metadata } from "next";
import { Wallet } from "lucide-react";
import { DataTable } from "@/components/admin/data-table";
import { Pagination } from "@/components/admin/pagination";
import { SubNav } from "@/components/admin/sub-nav";
import { PageHeader } from "@/components/shared/page-header";
import { requirePageRole } from "@/lib/auth-guards";
import { FEE_TABS } from "@/lib/fee-tabs";
import { first, fmtDate, toNumber } from "@/lib/format";
import { PAGE_SIZE, pagesFor, parsePage } from "@/lib/pagination";
import { prisma } from "@/lib/prisma";
import { formatCurrency } from "@/lib/utils";

export const metadata: Metadata = { title: "Payment history" };

export default async function PaymentsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requirePageRole("ADMIN");
  const page = parsePage(first((await searchParams).page));
  const [total, payments] = await Promise.all([
    prisma.payment.count(),
    prisma.payment.findMany({
      orderBy: [{ paidAt: "desc" }, { createdAt: "desc" }], skip: (page - 1) * PAGE_SIZE, take: PAGE_SIZE,
      include: { fee: { select: { feeStructure: { select: { name: true } }, student: { select: { studentCode: true, user: { select: { name: true } } } } } }, recordedBy: { select: { name: true } } },
    }),
  ]);
  const pages = pagesFor(total);
  return (
    <>
      <PageHeader title="Payment history" description="Every payment recorded in the system." breadcrumbs={[{ label: "Admin", href: "/admin/dashboard" }, { label: "Fees & Payments", href: "/admin/fees" }, { label: "Payments" }]} />
      <SubNav items={FEE_TABS} />
      <DataTable columns={["Date", "Student", "Fee", "Amount", "Method", "Reference", "Recorded by"]} emptyIcon={Wallet} emptyTitle="No payments yet"
        rows={payments.map((p) => ({ id: p.id, cells: [fmtDate(p.paidAt), `${p.fee.student.user.name} (${p.fee.student.studentCode})`, p.fee.feeStructure.name, formatCurrency(toNumber(p.amount)), p.method.replace("_", " ").toLowerCase(), p.referenceNumber ?? "-", p.recordedBy.name] }))} />
      {total > 0 && <Pagination page={Math.min(page, pages)} pages={pages} total={total} basePath="/admin/fees/payments" />}
    </>
  );
}
