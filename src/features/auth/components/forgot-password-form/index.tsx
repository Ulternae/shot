"use client"

import { useActionState, useEffect } from "react"
import { ForgotPasswordState } from "../../types/forgot-password.types"
import { forgotPasswordAction } from "../../actions/forgot-password/forgot-password.action"
import { useTranslations } from "next-intl"
import { toast } from "sonner"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { ZIcon } from "@zcorvus/z-icons/react"
import { Link } from "@/i18n/navigation"
import { FormErrors } from "@/components/common/FormErrors"

const ForgotPasswordForm = () => {
  const [state, action, isPending] = useActionState<ForgotPasswordState, FormData>(
    forgotPasswordAction,
    {
      success: false,
      error: null,
      values: {
        email: "",
      }
    }
  )

  const auth = useTranslations("auth")
  const common = useTranslations("common")

  useEffect(() => {
    if (state.success) {
      toast.success(auth("actions.emailSended"))
    }
  }, [auth, state.success])

  return (
    <form action={action} className="flex flex-col gap-2">

      <Input
        type="email"
        name={"email"}
        placeholder={common("fields.email")}
        defaultValue={state.values.email}
        isInvalid={!!state.fieldErrors?.email}
        required
        disabled={state.success}
      />

      {!state.success && (
        <FormErrors
          fieldErrors={state.fieldErrors}
        />
      )}

      {state.success && (
        <div className="pl-4 pt-4">
          <div className="relative -ml-4 -mt-4 px-4 border-input bg-background dark:bg-input-30 border rounded-md w-fit z-10">
            <span className="text-xs text-muted-foreground">
              {auth("actions.emailSended")}
            </span>
          </div>
          <div className="relative px-4 py-4 -mt-2 border-input border rounded-lg text-xs 1 bg-background dark:bg-input-30">
            <span>{auth("screens.forgotPassword.message")}</span>
          </div>
        </div>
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

export { ForgotPasswordForm }
