import { Skeleton } from "@/components/ui/skeleton";

const MapLoading = () => (
  <main className="relative h-[calc(100dvh-6.5rem)] min-h-[36rem] w-full overflow-hidden rounded-xl border bg-muted/40">
    <div className="absolute inset-x-3 top-3 flex gap-2">
      <Skeleton className="h-9 w-72" />
      <Skeleton className="ml-auto h-9 w-32" />
    </div>
    <Skeleton className="absolute inset-x-3 bottom-3 h-32" />
  </main>
);

export default MapLoading;
