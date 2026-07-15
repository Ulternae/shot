import { cn } from "@/lib/utils";

interface CaptureMetadataRowProps {
  label: string;
  value: string;
  className?: string;
}

const CaptureMetadataRow = ({ label, value, className }: CaptureMetadataRowProps) => (
  <div className={cn("min-w-0", className)}>
    <p className="text-[0.625rem] font-medium uppercase text-muted-foreground">{label}</p>
    <p className="truncate text-xs/relaxed font-medium text-foreground">{value}</p>
  </div>
);

export { CaptureMetadataRow };
export type { CaptureMetadataRowProps };
