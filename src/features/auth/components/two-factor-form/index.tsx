"use client"

import { InputOTPMethod, METHOD_AUTH, MethodAuth } from "@/components/ui/input-otp-method"
import { useActionState, useEffect, useRef, useState } from "react"
import { VerifyTwoFactorState } from "../../types/verify-two-factor.types"
import { useRouter } from "@/i18n/navigation"
import { useTranslations } from "next-intl"
import { cn } from "@/lib/utils/cn"
import { REGEXP_ONLY_DIGITS } from "input-otp"
import { Button } from "@/components/ui/button"
import { FormErrors } from "@/components/common/FormErrors"
import { verifyTwoFactorAction } from "../../actions/verify-two-factor/verify-two-factor.action"

const TwoFactorForm = () => {

  const [method, setMethod] = useState<MethodAuth>(METHOD_AUTH.TOTP)
  const [codeTOTP, setCodeTOTP] = useState("")
  const [codeBackup, setCodeBackup] = useState("")

  const router = useRouter()
  const formRef = useRef<HTMLFormElement>(null)
  const t = useTranslations("common")

  const [state, action, isPending] = useActionState<VerifyTwoFactorState, FormData>(verifyTwoFactorAction.bind(null, method), {
    values: { totpCode: "", backupCode: "" },
    fieldErrors: undefined,
    error: null,
    success: false
  })

  useEffect(() => {
    if (state.success) {
      router.push("/")
    }
  }, [state.success, router])

  const handleToggleMethod = () => {
    setMethod(method === METHOD_AUTH.TOTP ? METHOD_AUTH.BACKUP : METHOD_AUTH.TOTP)
    setCodeTOTP("")
    setCodeBackup("")
  }

  const handleCodeChange = (code: string) => {
    if (method === METHOD_AUTH.TOTP) {
      setCodeTOTP(code)
    } else {
      setCodeBackup(code)
    }
  }

  return (
    <form ref={formRef} action={action} className='flex flex-col gap-8'>
      <InputOTPMethod
        value={method === METHOD_AUTH.TOTP ? codeTOTP : codeBackup}
        showSeparator={false}
        method={method}
        pattern={method === METHOD_AUTH.TOTP ? REGEXP_ONLY_DIGITS : undefined}
        onChange={handleCodeChange}
        inputSlotClassName={cn("sm:w-10 text-lg font-medium", method === METHOD_AUTH.BACKUP && "w-8")}
        disabled={state.success || isPending}
        onComplete={() => formRef.current?.requestSubmit()}
      />

      <Button
        variant="link"
        onClick={handleToggleMethod}
        type="button"
        className="text-muted-foreground hover:text-foreground w-fit self-end px-0"
      >
        {method === METHOD_AUTH.TOTP ? t("two_fa_methods.backup") : t("two_fa_methods.totp")}
      </Button>

      <FormErrors fieldErrors={state.fieldErrors} />

      <input type="hidden" name="totpCode" value={codeTOTP} />
      <input type="hidden" name="backupCode" value={codeBackup} />
    </form>
  )

}

export { TwoFactorForm }