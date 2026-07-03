import { z } from "zod";

const reauthenticatePasswordSchema = z.object({
  email: z.email("INVALID_EMAIL"),
  password: z.string().min(8, "PASSWORD_TOO_SHORT"),
});

export { reauthenticatePasswordSchema };
export type ReauthenticatePasswordInput = z.infer<typeof reauthenticatePasswordSchema>;