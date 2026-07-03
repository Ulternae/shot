"use client"

import { useActionState, useEffect } from "react"
import { SignInState } from "../../types/sign-in.types"
import { signInAction } from "../../actions/sign-in/sign-in.action"
import { useTranslations } from "next-intl"
import { Link, useRouter } from "@/i18n/navigation";
import { Button } from "@/components/ui/button"
import { ZIcon } from "@zcorvus/z-icons/react"
import { Input } from "@/components/ui/input"
import { FormErrors } from "@/components/common/FormErrors"
import { InputPassword } from "@/components/ui/input-password"

const SignInForm = () => {
  const [state, action, isPending] = useActionState<SignInState, FormData>(
    signInAction,
    {
      success: false,
      error: null,
      twoFactorRedirect: false,
      values: {
        email: "",
        password: "",
      }
    }
  )

  const auth = useTranslations("auth")
  const common = useTranslations("common")

  const showError = Object.keys(state.fieldErrors || {}).length > 1
  const router = useRouter();

  useEffect(() => {
    if (state.success && !state.twoFactorRedirect) {
      router.push("/");
    } else if (state.success && state.twoFactorRedirect) {
      router.push("/auth/2fa");
    }
  }, [state.success, router, state.twoFactorRedirect]);

  const isCompleted = state.success


  return (
    <form action={action} className="flex flex-col gap-2">
      {isCompleted && (
        <div className="h-[96px] grid place-content-center">
          <ZIcon type="mina" name="spinner" className="size-8 animate-spin duration-700" />
        </div>
      )}
      {!isCompleted && (
        <>

          <Input
            type="email"
            name={"email"}
            placeholder={common("fields.email")}
            defaultValue={state.values.email}
            isInvalid={!!state.fieldErrors?.email}
            showErrorLabel={showError}
            required
          />

          <InputPassword
            name={"password"}
            placeholder={common("fields.password")}
            defaultValue={state.values.password}
            isInvalid={!!state.fieldErrors?.password}
            showErrorLabel={showError}
            required
          />

          <Button variant={"ghost"} type="button" className="w-fit self-end" size="sm">
            <Link href="/auth/forgot-password">
              <p className="text-xs text-muted-foreground">
                {auth("actions.forgotPassword")}
              </p>
            </Link>
          </Button>

          {state.error && (
            <FormErrors
              fieldErrors={state.fieldErrors}
            />
          )}

        </>
      )}
      <div className="flex gap-2 justify-end mt-2">
        <Link href="/auth/signup">
          <Button type="button" variant="outline" size="icon">
            <ZIcon type="mina" name="login" />
          </Button>
        </Link>
        <Button className="w-fit" disabled={isPending}>
          <p>{isPending ? auth("actions.loading") : auth("actions.signIn")}</p>
        </Button>
      </div>
    </form>
  );
}

export { SignInForm }
