import { z } from "zod";

const confirmIdentitySchema = z.object({
  email: z.email(),
  password: z.string().min(1),
});

type ConfirmIdentityInput = z.infer<typeof confirmIdentitySchema>;

export { confirmIdentitySchema };
export type { ConfirmIdentityInput };
