import { z } from "zod";

/** The same rule as on the server: at least 10 characters, at most 72 bytes. */
export const newPassword = z
  .string()
  .min(10, "Please use at least 10 characters")
  .refine((value) => new TextEncoder().encode(value).length <= 72, "Please use a shorter password");
