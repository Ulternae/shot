import { Button } from "@/components/ui/button";
import { CoreCameraSlash, CoreLocationDot } from "@zcorvus/core-react";

interface CaptureCameraCardActionsProps {
  requestCamera: () => void;
}

const CaptureCameraCardActions = ({
  requestCamera,
}: CaptureCameraCardActionsProps) => {
  return (
    <div className="absolute bottom-4 right-4 flex gap-2">
      <Button className="gap-1" onClick={requestCamera}>
        <CoreCameraSlash className="size-3.5" aria-hidden="true" />
        <p>Activar cámara</p>
      </Button>
      <Button className="gap-1">
        <CoreLocationDot className="size-3.5" aria-hidden="true" />
        <p>Obtener GPS</p>
      </Button>
    </div>
  );
};

export { CaptureCameraCardActions };
