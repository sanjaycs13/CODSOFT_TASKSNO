import { Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { z } from "zod";
import { getCurrentUser } from "@/lib/auth-guards";
import { prisma } from "@/lib/prisma";
import type { FormState } from "@/lib/form-types";
import type { Role } from "@/types";

export type { FormState };
export type ActionUser = NonNullable<Awaited<ReturnType<typeof getCurrentUser>>>;

/** A business-rule error whose message is safe to show to the user. */
export class ActionError extends Error {}

export const FORBIDDEN: FormState = { message: "You do not have permission to do this." };

export function formDataToObject(fd: FormData) {
  const obj: Record<string, unknown> = {};
  for (const key of new Set(fd.keys())) {
    const all = fd.getAll(key).filter((v) => typeof v === "string");
    obj[key] = all.length > 1 ? all : all[0];
  }
  return obj;
}

/** Echo submitted values back so the form keeps what the user typed (passwords are never echoed). */
export function valuesFrom(raw: Record<string, unknown>) {
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(raw)) if (typeof v === "string" && !/password/i.test(k)) out[k] = v;
  return out;
}

export async function requireActionUser(...roles: Role[]) {
  const user = await getCurrentUser();
  if (!user || !roles.includes(user.role)) return null;
  return user;
}

export function prismaMessage(e: unknown, uniqueMessage?: string) {
  if (e instanceof Prisma.PrismaClientKnownRequestError) {
    if (e.code === "P2002") return uniqueMessage ?? "A record with the same unique value already exists.";
    if (e.code === "P2003") return "This record is linked to other data, so it cannot be changed or removed.";
    if (e.code === "P2025") return "The record no longer exists.";
  }
  console.error(e);
  return "Something went wrong. Please try again.";
}

export async function audit(actorId: string, action: string, entity: string, entityId?: string | null) {
  await prisma.auditLog.create({ data: { actorId, action, entity, entityId: entityId ?? null } }).catch(() => {});
}

type RunOptions<S extends z.ZodTypeAny> = {
  roles: Role[];
  schema: S;
  formData: FormData;
  handler: (data: z.infer<S>, user: ActionUser) => Promise<string | void>;
  revalidate: string[];
  redirectTo?: string;
  uniqueMessage?: string;
};

/** Auth check -> Zod validation -> handler -> revalidate/redirect, with friendly errors. */
export async function runAction<S extends z.ZodTypeAny>(o: RunOptions<S>): Promise<FormState> {
  const user = await requireActionUser(...o.roles);
  if (!user) return FORBIDDEN;

  const raw = formDataToObject(o.formData);
  const parsed = o.schema.safeParse(raw);
  if (!parsed.success) {
    return {
      message: "Please fix the highlighted fields.",
      fieldErrors: parsed.error.flatten().fieldErrors as Record<string, string[] | undefined>,
      values: valuesFrom(raw),
    };
  }

  let message: string | void;
  try {
    message = await o.handler(parsed.data, user);
  } catch (e) {
    const text = e instanceof ActionError ? e.message : prismaMessage(e, o.uniqueMessage);
    return { message: text, values: valuesFrom(raw) };
  }

  o.revalidate.forEach((p) => revalidatePath(p));
  if (o.redirectTo) redirect(o.redirectTo);
  return { ok: true, message: message ?? undefined };
}

export type DeleteResult = { ok: boolean; message?: string };

export async function runDelete(roles: Role[], fn: (user: ActionUser) => Promise<void>, revalidate: string[]): Promise<DeleteResult> {
  const user = await requireActionUser(...roles);
  if (!user) return { ok: false, message: FORBIDDEN.message };
  try {
    await fn(user);
  } catch (e) {
    return { ok: false, message: e instanceof ActionError ? e.message : prismaMessage(e) };
  }
  revalidate.forEach((p) => revalidatePath(p));
  return { ok: true };
}
