import { cn } from "@/lib/utils/cn";

interface TwoFactorEnableStepItem {
  active: boolean;
  completed: boolean;
  key: string;
  label: string;
}

interface StepIndicatorProps {
  steps: TwoFactorEnableStepItem[];
}

const StepIndicator = ({ steps }: StepIndicatorProps) => (
  <div className="flex justify-end gap-1">
    {steps.map((item, index) => (
      <span
        aria-label={item.label}
        className="group relative flex size-2 items-center justify-center"
        key={item.key}
        title={item.label}
      >
        <span
          className={cn(
            "size-2 rounded-full bg-muted-foreground/50 transition-colors",
            item.completed && "bg-foreground/70",
            item.active && "bg-primary",
          )}
        />
        <span className="pointer-events-none absolute bottom-full left-1/2 mb-2 w-max -translate-x-1/2 rounded-md bg-foreground px-2.5 py-1 text-[0.625rem] font-medium text-background opacity-0 shadow-sm transition-opacity before:absolute before:left-1/2 before:top-full before:size-2 before:-translate-x-1/2 before:-translate-y-1/2 before:rotate-45 before:bg-foreground group-hover:opacity-100">
          {index + 1}.{item.label}
        </span>
      </span>
    ))}
  </div>
);

export { StepIndicator };
export type { TwoFactorEnableStepItem };
