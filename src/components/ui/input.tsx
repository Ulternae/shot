import * as React from "react"

import { cn } from "@/lib/utils/cn"

type InputProps = React.ComponentProps<"input"> & {
  isInvalid?: boolean
  showErrorLabel?: boolean
  containerClassName?: string
  errorOverlayClassName?: string
}

function Input({
  containerClassName,
  className,
  type,
  isInvalid,
  errorOverlayClassName,
  showErrorLabel = false,
  ...props
}: InputProps) {
  return (
    <div className={cn("relative group", containerClassName)}>
      <input
        type={type}
        data-slot="input"
        aria-invalid={isInvalid || props["aria-invalid"]}
        className={cn(
          "h-7 w-full min-w-0 rounded-md border border-input bg-input/20 px-2 py-0.5 text-sm transition-colors outline-none file:inline-flex file:h-6 file:border-0 file:bg-transparent file:text-xs/relaxed file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/20 md:text-xs/relaxed dark:bg-input/30 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40",
          isInvalid &&
            "border-destructive/70 focus-visible:border-destructive/50 focus-visible:ring-destructive/50",
          className
        )}
        {...props}
      />

      {showErrorLabel && isInvalid && (
        <span
          className={cn(
            "absolute top-1/2 right-3 -translate-y-1/2 bg-background pl-2 text-xs uppercase leading-none text-destructive transition-all duration-300 pointer-events-none group-focus-within:opacity-0 dark:bg-input/30",
            errorOverlayClassName
          )}
        >
          {props.placeholder}
        </span>
      )}
    </div>
  )
}

export { Input }