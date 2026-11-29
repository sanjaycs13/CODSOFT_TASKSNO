"use server";

import bcrypt from "bcryptjs";
import { ActionError, audit, runAction, type FormState } from "@/lib/action-helpers";
import { prisma } from "@/lib/prisma";
import { passwordChangeSchema } from "@/validations/people";

/** Any signed-in user can change their own password after confirming the current one. */
export async function changePasswordAction(_prev: FormState, formData: FormData): Promise<FormState> {
  return runAction({
    roles: ["ADMIN", "TEACHER", "STUDENT"],
    schema: passwordChangeSchema,
    formData,
    revalidate: [],
    handler: async (d, user) => {
      const record = await prisma.user.findUnique({ where: { id: user.id }, select: { passwordHash: true } });
      if (!record || !(await bcrypt.compare(d.currentPassword, record.passwordHash))) throw new ActionError("Your current password is incorrect.");
      await prisma.user.update({ where: { id: user.id }, data: { passwordHash: await bcrypt.hash(d.newPassword, 12) } });
      await audit(user.id, "CHANGE_PASSWORD", "User", user.id);
      return "Password updated.";
    },
  });
}
