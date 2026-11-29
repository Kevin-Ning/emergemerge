import { z } from "zod";

export const registrationSchema = z.object({
  username: z.string().trim().min(3).max(30).regex(/^[a-zA-Z0-9_.]+$/).transform((value) => value.toLowerCase()),
  name: z.string().trim().min(1).max(60),
  password: z.string().min(8).max(128),
  turnstileToken: z.string().min(1),
});

export function internalEmailFor(username: string) {
  return `${username}@accounts.emergemerge.invalid`;
}
