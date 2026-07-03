"use client"

import { useActionState, useEffect } from "react"
import { ResetPasswordState } from "../../types/reset-password.types"
import { resetPasswordAction } from "../../actions/reset-password/reset-password.action"
import { useTranslations } from "next-intl"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { ZIcon } from "@zcorvus/z-icons/react"
import { Link } from "@/i18n/navigation"
import { FormErrors } from "@/components/common/FormErrors"
import { redirect } from "@/i18n/navigation";
import { InputPassword } from "@/components/ui/input-password"

interface ResetPasswordFormProps {
  token: string
  locale: string
}

const ResetPasswordForm = ({ token, locale }: ResetPasswordFormProps) => {
  const [state, action, isPending] = useActionState<ResetPasswordState, FormData>(
    resetPasswordAction.bind(null, token),
    {
      success: false,
      error: null,
      values: {
        newPassword: "",
        confirmPassword: "",
      }
    }
  )

  const auth = useTranslations("auth")
  const common = useTranslations("common")

  useEffect(() => {
    if (state.success) {
      toast.success(auth("screens.resetPassword.message"))
      const timer = setTimeout(() => {
        redirect({ href: "/auth/login", locale: locale })
      }, 2000)

      return () => clearTimeout(timer)
    }
  }, [auth, state.success, locale])

  const isCompleted = state.success

  return (
    <form action={action} className="flex flex-col gap-2">
      {isCompleted && (
        <div className="h-[80px] grid place-content-center">
          <ZIcon type="mina" name="spinner" className="size-8 animate-spin duration-700" />
        </div>
      )}
      {!isCompleted && (
        <>
          <InputPassword
            name={"newPassword"}
            placeholder={common("fields.newPassword")}
            defaultValue={state.values.newPassword}
            isInvalid={!!state.fieldErrors?.newPassword}
            required
            disabled={state.success}
          />

          <InputPassword
            name={"confirmPassword"}
            placeholder={common("fields.confirmPassword")}
            defaultValue={state.values.confirmPassword}
            isInvalid={!!state.fieldErrors?.confirmPassword}
            required
            disabled={state.success}
          />

          {!state.success && (
            <FormErrors
              fieldErrors={state.fieldErrors}
            />
          )}
        </>
      )}

      <div className="flex gap-2 justify-end mt-2">
        <Link href="/auth/login">
          <Button type="button" variant="outline" size="icon">
            <ZIcon type="mina" name="login" />
          </Button>
        </Link>
        <Button className="w-fit" disabled={isPending || state.success}>
          <p>{isPending ? auth("actions.loading") : common("actions.confirm")}</p>
        </Button>
      </div>
    </form>
  )
}

export { ResetPasswordForm }
