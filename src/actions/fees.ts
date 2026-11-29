"use server";

import { ActionError, audit, runAction, type FormState } from "@/lib/action-helpers";
import { toNumber } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { assignFeesSchema, paymentSchema } from "@/validations/admin";

/** Record a manual payment. Amount is checked against the outstanding balance on the server. */
export async function recordPaymentAction(feeId: string, _prev: FormState, formData: FormData): Promise<FormState> {
  return runAction({
    roles: ["ADMIN"], schema: paymentSchema, formData,
    uniqueMessage: "This reference number has already been recorded.",
    revalidate: ["/admin/fees", `/admin/fees/${feeId}`, "/admin/fees/payments", "/admin/dashboard", "/admin/reports"],
    redirectTo: `/admin/fees/${feeId}`,
    handler: async (d, user) => {
      await prisma.$transaction(async (tx) => {
        const fee = await tx.fee.findUnique({ where: { id: feeId }, select: { amount: true } });
        if (!fee) throw new ActionError("Fee not found.");
        const paid = toNumber((await tx.payment.aggregate({ where: { feeId }, _sum: { amount: true } }))._sum.amount);
        const total = toNumber(fee.amount);
        const balance = Math.round((total - paid) * 100) / 100;
        if (balance <= 0) throw new ActionError("This fee is already fully paid.");
        if (d.amount > balance) throw new ActionError(`The amount exceeds the outstanding balance of ${balance.toFixed(2)}.`);

        await tx.payment.create({
          data: { feeId, amount: d.amount, paidAt: d.paidAt, method: d.method, referenceNumber: d.referenceNumber ?? null, notes: d.notes ?? null, recordedById: user.id },
        });
        const newPaid = paid + d.amount;
        await tx.fee.update({ where: { id: feeId }, data: { status: newPaid >= total - 0.001 ? "PAID" : "PARTIAL" } });
      });
      await audit(user.id, "RECORD_PAYMENT", "Payment", feeId);
    },
  });
}

/** Assign a fee structure to every student in a class, or to all students. Existing assignments are skipped. */
export async function assignFeesAction(_prev: FormState, formData: FormData): Promise<FormState> {
  return runAction({
    roles: ["ADMIN"], schema: assignFeesSchema, formData,
    revalidate: ["/admin/fees", "/admin/dashboard", "/admin/reports"],
    handler: async (d, user) => {
      const structure = await prisma.feeStructure.findUnique({ where: { id: d.feeStructureId }, select: { amount: true } });
      if (!structure) throw new ActionError("Fee structure not found.");
      const students =
        d.target === "ALL"
          ? await prisma.student.findMany({ select: { id: true } })
          : (await prisma.enrollment.findMany({ where: { classId: d.target }, select: { studentId: true } })).map((e) => ({ id: e.studentId }));
      if (students.length === 0) throw new ActionError("There are no students in the selected target.");

      const result = await prisma.fee.createMany({
        data: students.map((s) => ({ studentId: s.id, feeStructureId: d.feeStructureId, amount: structure.amount, dueDate: d.dueDate })),
        skipDuplicates: true,
      });
      await audit(user.id, "ASSIGN_FEES", "Fee", d.feeStructureId);
      return `Fee assigned to ${result.count} student(s). ${students.length - result.count} already had it.`;
    },
  });
}
