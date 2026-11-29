import { z } from "zod";

export const requiredStr = (label: string, max = 120) =>
  z.string({ required_error: `${label} is required` }).trim().min(1, `${label} is required`).max(max, `${label} is too long`);

export const optionalStr = (max = 500) =>
  z.preprocess((v) => (typeof v === "string" && v.trim() === "" ? undefined : v), z.string().trim().max(max, "Too long").optional());

export const dateField = (label: string) => z.coerce.date({ errorMap: () => ({ message: `${label} is required` }) });

export const checkbox = z.preprocess((v) => v === "on" || v === "true" || v === true, z.boolean());

export const emailField = z
  .string({ required_error: "Email is required" })
  .trim()
  .toLowerCase()
  .min(1, "Email is required")
  .email("Enter a valid email address");

export const passwordField = z.string({ required_error: "Password is required" }).min(8, "Use at least 8 characters").max(72, "Use at most 72 characters");

export const optionalPassword = z.preprocess((v) => (v === "" || v == null ? undefined : v), passwordField.optional());
