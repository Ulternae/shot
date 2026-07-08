interface CaptureS3KeyParams {
  localCaptureId: string;
  organizationId: string;
}

interface CaptureS3Keys {
  annotated: string;
  original: string;
}

const normalizeS3Segment = (value: string) => {
  const segment = value.trim().replace(/[\\/]+/g, "_");

  if (!segment) {
    throw new Error("S3 segment cannot be empty");
  }

  return segment;
};

const buildCaptureS3Keys = ({
  localCaptureId,
  organizationId,
}: CaptureS3KeyParams): CaptureS3Keys => {
  const organizationSegment = normalizeS3Segment(organizationId);
  const captureSegment = normalizeS3Segment(localCaptureId);
  const baseKey = `organizations/${organizationSegment}/captures/${captureSegment}`;

  return {
    annotated: `${baseKey}/annotated.jpg`,
    original: `${baseKey}/original.jpg`,
  };
};

export { buildCaptureS3Keys, normalizeS3Segment };
export type { CaptureS3KeyParams, CaptureS3Keys };
