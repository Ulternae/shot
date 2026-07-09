import { CoreCameraSlash } from "@zcorvus/core-react";

const CaptureCameraCardPermissions = () => {
  return (
    <div className="absolute w-full h-full flex flex-col gap-4 justify-center items-center ">
      <section className="bg-muted grid place-content-center p-4 rounded-lg size-10">
        <CoreCameraSlash />
      </section>
      <section className="flex flex-col">
        <h1 className="text-sm font-medium text-center">¡Activa la cámara!</h1>
        <p className="text-xs text-center text-muted-foreground">
          Permite el acceso a la cámara para preparar una captura verificable.
        </p>
      </section>
    </div>
  );
};

export { CaptureCameraCardPermissions };
