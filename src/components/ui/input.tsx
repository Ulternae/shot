import * as React from "react"

import { cn } from '@/lib/utils/cn'

function Input({ containerClassName, className, type, isInvalid, errorOverlayClassName, showErrorLabel = false, ...props }: React.ComponentProps<"input"> & { isInvalid?: boolean, showErrorLabel?: boolean, containerClassName?: string, errorOverlayClassName?: string }) {

  return (
    <div className={cn("relative group", containerClassName)}>
      <input
        type={type}
        data-slot="input"
        className={cn(
          "relative transition-all duration-300 file:text-foreground placeholder:text-muted-foreground selection:bg-primary bg-background selection:text-primary-foreground dark:bg-input-30 border-input h-9 w-full min-w-0 rounded-md border px-3 py-1 text-base shadow-xs outline-none file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",
          "focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]",
          "aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive",
          isInvalid && "border-destructive/70 focus-visible:border-destructive/50 focus-visible:ring-destructive/50",
          className
        )}
        {...props}
      />
      {showErrorLabel && isInvalid && (
        <span className={cn("absolute transition-all duration-300 group-focus-within:opacity-0 bg-background dark:bg-input-30 text-destructive bg-self pl-2 self-center top-1/2 right-3 -translate-y-1/2 text-xs uppercase leading-none pointer-events-none", errorOverlayClassName)}>
          {props.placeholder}
        </span>
      )}
    </div>

  )
}

export { Input }
