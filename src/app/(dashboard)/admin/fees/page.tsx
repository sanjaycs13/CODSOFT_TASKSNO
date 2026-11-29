import type { Metadata } from "next";
import type { Prisma } from "@prisma/client";
import Link from "next/link";
import { CircleDollarSign, Wallet } from "lucide-react";
import { DataTable } from "@/components/admin/data-table";
import { FilterBar } from "@/components/admin/filter-bar";
import { Pagination } from "@/components/admin/pagination";
import { SubNav } from "@/components/admin/sub-nav";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { requirePageRole } from "@/lib/auth-guards";
import { FEE_TABS } from "@/lib/fee-tabs";
import { first, fmtDate, toNumber } from "@/lib/format";
import { PAGE_SIZE, pagesFor, parsePage } from "@/lib/pagination";
import { prisma } from "@/lib/prisma";
import { formatCurrency } from "@/lib/utils";

export const metadata: Metadata = { title: "Fees & Payments" };

const statusVariant = { PAID: "success", PARTIAL: "warning", PENDING: "destructive" } as const;

export default async function FeesPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requirePageRole("ADMIN");
  const sp = await searchParams;
  const q = first(sp.q)?.trim() ?? "";
  const status = first(sp.status) ?? "";
  const page = parsePage(first(sp.page));

  const where: Prisma.FeeWhereInput = {
    ...(q ? { OR: [{ student: { studentCode: { contains: q, mode: "insensitive" } } }, { student: { user: { name: { contains: q, mode: "insensitive" } } } }] } : {}),
    ...(status === "PAID" || status === "PARTIAL" || status === "PENDING" ? { status } : {}),
  };

  const [total, fees, billed, collected] = await Promise.all([
    prisma.fee.count({ where }),
    prisma.fee.findMany({
      where, orderBy: [{ dueDate: "asc" }, { createdAt: "desc" }], skip: (page - 1) * PAGE_SIZE, take: PAGE_SIZE,
      include: { student: { select: { studentCode: true, user: { select: { name: true } } } }, feeStructure: { select: { name: true } }, payments: { select: { amount: true } } },
    }),
    prisma.fee.aggregate({ _sum: { amount: true } }),
    prisma.payment.aggregate({ _sum: { amount: true } }),
  ]);
  const billedTotal = toNumber(billed._sum.amount);
  const collectedTotal = toNumber(collected._sum.amount);
  const pages = pagesFor(total);

  return (
    <>
      <PageHeader title="Fees & Payments" description="Track fees, record manual payments and see outstanding balances." breadcrumbs={[{ label: "Admin", href: "/admin/dashboard" }, { label: "Fees & Payments" }]} />
      <SubNav items={FEE_TABS} />
      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <StatCard label="Total billed" value={formatCurrency(billedTotal)} icon={CircleDollarSign} />
        <StatCard label="Collected" value={formatCurrency(collectedTotal)} icon={Wallet} />
        <StatCard label="Outstanding" value={formatCurrency(Math.max(0, billedTotal - collectedTotal))} icon={Wallet} />
      </div>
      <FilterBar action="/admin/fees" search={q} searchPlaceholder="Search by student name or ID"
        filters={[{ name: "status", label: "All statuses", value: status, options: [{ value: "PENDING", label: "Pending" }, { value: "PARTIAL", label: "Partial" }, { value: "PAID", label: "Paid" }] }]} />
      <DataTable
        columns={["Student", "Fee", "Amount", "Paid", "Balance", "Due", "Status"]}
        emptyIcon={Wallet} emptyTitle="No fees found" emptyText="Create a fee structure, then assign it to a class from the Assign fees tab."
        rows={fees.map((f) => {
          const paid = f.payments.reduce((s, p) => s + toNumber(p.amount), 0);
          const amount = toNumber(f.amount);
          return {
            id: f.id,
            cells: [
              <span key="s"><span className="font-medium">{f.student.user.name}</span> <span className="text-xs text-muted-foreground">{f.student.studentCode}</span></span>,
              f.feeStructure.name, formatCurrency(amount), formatCurrency(paid), formatCurrency(Math.max(0, amount - paid)), fmtDate(f.dueDate),
              <Badge key="b" variant={statusVariant[f.status]}>{f.status.toLowerCase()}</Badge>,
            ],
            actions: <Button asChild variant="ghost" size="sm"><Link href={`/admin/fees/${f.id}`}>{f.status === "PAID" ? "View" : "Record payment"}</Link></Button>,
          };
        })}
      />
      {total > 0 && <Pagination page={Math.min(page, pages)} pages={pages} total={total} basePath="/admin/fees" params={{ q, status }} />}
    </>
  );
}
