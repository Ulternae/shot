import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp"
import { Fragment } from "react"
import { cn } from "@/lib/utils/cn";

export const METHOD_AUTH = {
  BACKUP: "backup",
  TOTP: "totp"
} as const

export type MethodAuth = typeof METHOD_AUTH[keyof typeof METHOD_AUTH]

interface InputOTPMethodProps {
  method: MethodAuth;
  containerClassName?: string
  inputSlotClassName?: string
  showSeparator?: boolean
}

type Props =
  Omit<React.ComponentProps<typeof InputOTP>, "maxLength" | "render" | "children"> &
  InputOTPMethodProps;

const InputOTPMethod = ({ method, className, containerClassName, inputSlotClassName, showSeparator = true, ...props }: Props) => {

  const totalSlots = method === "totp" ? 6 : 11

  return (

    <InputOTP
      {...props}
      maxLength={totalSlots}
      className={cn(className)}
      containerClassName={cn(containerClassName)}
    >
      <InputOTPGroup
        className='flex flex-wrap justify-center gap-2 *:data-[active=true]:ring-0 *:data-[slot=input-otp-slot]:rounded-none *:data-[slot=input-otp-slot]:border-0 *:data-[slot=input-otp-slot]:border-b-2 *:data-[slot=input-otp-slot]:shadow-none *:dark:data-[slot=input-otp-slot]:bg-transparent'
      >
        {Array.from({ length: totalSlots }).map((_, index) => {
          const isMiddle = totalSlots % 2 === 0 && index === totalSlots / 2
          return (
            <Fragment key={index}>
              {isMiddle && showSeparator && <div className="w-8 hidden sm:flex" />}
              <InputOTPSlot className={inputSlotClassName} index={index} />
            </Fragment>
          )
        })}
      </InputOTPGroup>

    </InputOTP>

  )

}

export { InputOTPMethod }