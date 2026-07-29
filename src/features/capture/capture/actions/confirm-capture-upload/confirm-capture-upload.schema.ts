import { z } from "zod";
import { participantUserIdsSchema } from "../../schemas/capture-participant.schema";

const confirmCaptureUploadSchema = z.object({
  events: z.array(z.string().min(1)).default([]),
  localCaptureId: z.string().min(1),
  organizationId: z.string().min(1),
  participantUserIds: participantUserIdsSchema,
  photoCaptureId: z.string().min(1),
});

type ConfirmCaptureUploadInput = z.infer<typeof confirmCaptureUploadSchema>;

export { confirmCaptureUploadSchema };
export type { ConfirmCaptureUploadInput };
