/* eslint-disable @next/next/no-img-element */

const CaptureImagePreview = ({
  alt,
  imageUrl,
}: {
  alt: string;
  imageUrl: string;
}) => (
  <div className="grid min-h-72 place-items-center overflow-hidden rounded-lg border border-border bg-black/90">
    <img
      src={imageUrl}
      alt={alt}
      className="max-h-[70dvh] w-full object-contain"
    />
  </div>
);

export { CaptureImagePreview };
