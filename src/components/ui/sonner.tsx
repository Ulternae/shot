"use client"

import { useTheme } from "next-themes"
import { Toaster as Sonner, type ToasterProps } from "sonner"
import { CoreArrowsRotate, CoreCircleCheck, CoreCircleExclamation, CoreCircleInfo, CoreXmark } from "@zcorvus/core-react"

const Toaster = ({ ...props }: ToasterProps) => {
  const { theme = "system" } = useTheme()

  return (
    <Sonner
      theme={theme as ToasterProps["theme"]}
      className="toaster group"
      icons={{
        success: (
          <CoreCircleCheck className="size-4" />
        ),
        info: (
          <CoreCircleInfo className="size-4" />
        ),
        warning: (
          <CoreCircleExclamation className="size-4" />
        ),
        error: (
          <CoreXmark className="size-4" />
        ),
        loading: (
          <CoreArrowsRotate className="size-4 animate-spin" />
        ),
      }}
      style={
        {
          "--normal-bg": "var(--popover)",
          "--normal-text": "var(--popover-foreground)",
          "--normal-border": "var(--border)",
          "--border-radius": "var(--radius)",
        } as React.CSSProperties
      }
      toastOptions={{
        classNames: {
          toast: "cn-toast",
        },
      }}
      {...props}
    />
  )
}

export { Toaster }
