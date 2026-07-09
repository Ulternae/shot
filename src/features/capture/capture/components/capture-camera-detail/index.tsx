import { CoreCamera } from "@zcorvus/core-react";

const CaptureCameraDetail = () => {
  return (
    <section className="bg-input-30 p-4 border rounded-r-lg flex-1 shadow-[-12px_0_10px_-6px_var(--background)] border-border">
      <CoreCamera />
    </section>
  );
};

export { CaptureCameraDetail };
