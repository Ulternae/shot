import { CoreArrowsRotate } from "@zcorvus/core-react";
import { cn } from "@/lib/utils/cn";

interface AuthPendingStateProps {
  className?: string;
  label: string;
}

const AuthPendingState = ({ className, label }: AuthPendingStateProps) => {
  return (
    <div className={cn("grid place-content-center", className)} role="status" aria-label={label}>
      <CoreArrowsRotate
        aria-hidden="true"
        className="size-8 animate-[spin_700ms_linear_infinite] motion-reduce:animate-[spin_1400ms_linear_infinite]"
      />
    </div>
  );
};

export { AuthPendingState };
