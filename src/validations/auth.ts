import { z } from "zod";

const email = z.string().trim().toLowerCase().min(1, "Email is required").email("Enter a valid email address");

/** Used by the login form in the browser (react-hook-form). */
export const loginFormSchema = z.object({
  email,
  password: z.string().min(1, "Password is required").max(128, "Password is too long"),
  remember: z.boolean(),
});
export type LoginFormValues = z.infer<typeof loginFormSchema>;

/** Used on the server by Auth.js. Credentials arrive as strings. */
export const credentialsSchema = z.object({
  email,
  password: z.string().min(1).max(128),
  remember: z
    .union([z.boolean(), z.enum(["true", "false"])])
    .optional()
    .transform((v) => v === true || v === "true"),
});
