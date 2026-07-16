"use client";

/* eslint-disable @next/next/no-img-element */

import { CoreImage } from "@zcorvus/core-react";
import { useEffect, useState } from "react";

interface CaptureQueueThumbnailProps {
  blob: Blob;
}

const CaptureQueueThumbnail = ({ blob }: CaptureQueueThumbnailProps) => {
  const [source, setSource] = useState<null | string>(null);

  useEffect(() => {
    const objectUrl = URL.createObjectURL(blob);
    setSource(objectUrl);

    return () => {
      URL.revokeObjectURL(objectUrl);
    };
  }, [blob]);

  return (
    <div className="grid size-11 shrink-0 place-items-center overflow-hidden rounded-md border border-border bg-muted/40 text-muted-foreground">
      {source ? (
        <img src={source} alt="" className="size-full object-cover" />
      ) : (
        <CoreImage className="size-4" aria-hidden="true" />
      )}
    </div>
  );
};

export { CaptureQueueThumbnail };
export type { CaptureQueueThumbnailProps };
