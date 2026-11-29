"use server";

import { AuthError } from "next-auth";
import { signIn, signOut } from "@/auth";
import { isRateLimited, recordFailure, resetFailures } from "@/lib/rate-limit";
import { loginFormSchema } from "@/validations/auth";

export type LoginResult = { error: string } | undefined;

export async function loginAction(input: unknown): Promise<LoginResult> {
  const parsed = loginFormSchema.safeParse(input);
  if (!parsed.success) return { error: "Please enter a valid email and password." };
  const { email, password, remember } = parsed.data;

  if (isRateLimited(email)) {
    return { error: "Too many failed attempts. Please wait 15 minutes and try again." };
  }

  try {
    // On success this throws a redirect to /dashboard, which sends each role to its own dashboard.
    await signIn("credentials", { email, password, remember: String(remember), redirectTo: "/dashboard" });
  } catch (error) {
    if (error instanceof AuthError) {
      recordFailure(email);
      return {
        error: error.type === "CredentialsSignin" ? "Invalid email or password. Please try again." : "Something went wrong. Please try again.",
      };
    }
    resetFailures(email); // not an auth error: this is the success redirect
    throw error;
  }
}

export async function logoutAction(): Promise<void> {
  await signOut({ redirectTo: "/login" });
}
