import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { fail } from "@/lib/api-response";
import { DASHBOARD_PATH, type Role } from "@/types";

/** The signed-in user, re-checked against the database (role and active status are never trusted from the token alone). */
export async function getCurrentUser() {
  const session = await auth();
  const id = session?.user?.id;
  if (!id) return null;
  const user = await prisma.user.findUnique({
    where: { id },
    select: { id: true, name: true, email: true, role: true, status: true },
  });
  if (!user || user.status !== "ACTIVE") return null;
  return user;
}

/** For pages and layouts: redirects to /login, or to the user's own dashboard if the role is wrong. */
export async function requirePageRole(...roles: Role[]) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (!roles.includes(user.role)) redirect(DASHBOARD_PATH[user.role]);
  return user;
}

/** For API route handlers: returns `{ user }` or `{ error }` (a 401/403 JSON response to return directly). */
export async function requireApiRole(...roles: Role[]) {
  const user = await getCurrentUser();
  if (!user) return { error: fail("Authentication required", 401, "UNAUTHENTICATED") } as const;
  if (!roles.includes(user.role)) return { error: fail("You do not have permission to do this", 403, "FORBIDDEN") } as const;
  return { user } as const;
}
