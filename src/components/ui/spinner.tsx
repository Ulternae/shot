import { cn } from "@/lib/utils"
import { CoreArrowsRotate } from "@zcorvus/core-react"

function Spinner({ className, ...props }: React.ComponentProps<"svg">) {
  return (
    <CoreArrowsRotate data-slot="spinner" role="status" aria-label="Loading" className={cn("size-4 animate-spin", className)} {...props} />
  )
}

export { Spinner }
