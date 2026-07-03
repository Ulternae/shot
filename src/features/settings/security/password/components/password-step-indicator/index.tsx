"use client";

import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils/cn";

interface PasswordStep {
  key: string;
  label: string;
}

interface PasswordStepIndicatorProps {
  currentStep: string;
  steps: PasswordStep[];
}

const PasswordStepIndicator = ({ currentStep, steps }: PasswordStepIndicatorProps) => {
  return (
    <div className="flex justify-end gap-1">
      {steps.map((step) => (
        <Tooltip key={step.key}>
          <TooltipTrigger asChild>
            <button
              type="button"
              aria-label={step.label}
              className={cn(
                "size-3 rounded-full bg-muted-foreground/60 transition-colors",
                currentStep === step.key && "bg-primary",
              )}
            />
          </TooltipTrigger>
          <TooltipContent>
            <p>{step.label}</p>
          </TooltipContent>
        </Tooltip>
      ))}
    </div>
  );
};

export { PasswordStepIndicator };
export type { PasswordStep };
