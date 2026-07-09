import { z } from "zod";

const requestCaptureUploadSchema = z.object({
  capturedAt: z.iso.datetime(),
  clientProofHash: z.string().min(1),
  createdOfflineAt: z.iso.datetime(),
  description: z.string().optional(),
  events: z.array(z.string().min(1)).default([]),
  fileSize: z.number().int().nonnegative(),
  gpsAccuracyM: z.number().nonnegative().nullable(),
  latitude: z.number().min(-90).max(90),
  localCaptureId: z.string().min(1),
  longitude: z.number().min(-180).max(180),
  mimeType: z.string().min(1),
  organizationId: z.string().min(1),
  sha256Original: z.string().min(1),
});

type RequestCaptureUploadInput = z.infer<typeof requestCaptureUploadSchema>;

export { requestCaptureUploadSchema };
export type { RequestCaptureUploadInput };
