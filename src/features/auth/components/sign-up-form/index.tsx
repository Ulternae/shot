"use client";

import { useActionState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Link, useRouter } from "@/i18n/navigation";
import { ZIcon } from "@zcorvus/z-icons/react";
import { useTranslations } from "next-intl";
import { signUpAction } from "../../actions/sign-up/sign-up.action";
import { SignUpState } from "../../types/sign-up.types";
import { FormErrors } from "@/components/common/FormErrors";
import { InputPassword } from "@/components/ui/input-password";

const SignUpForm = () => {
  const [state, action, isPending] = useActionState<SignUpState, FormData>(signUpAction, {
    success: false,
    error: null,
    values: {
      name: "",
      email: "",
      password: "",
    },
  });

  const auth = useTranslations("auth");
  const common = useTranslations("common");

  const showError = Object.keys(state.fieldErrors || {}).length > 1
  const router = useRouter();

  useEffect(() => {
    if (state.success) {
      router.push("/");
    }
  }, [state.success, router]);

  const isCompleted = state.success
  return (
    <form action={action} className="flex flex-col gap-2">
      {isCompleted && (
        <div className="h-[132px] grid place-content-center">
          <ZIcon type="mina" name="spinner" className="size-8 animate-spin duration-700" />
        </div>
      )}
      {!isCompleted && (
        <>
          <Input
            type="text"
            name={"name"}
            placeholder={common("fields.name")}
            required
            defaultValue={state.values.name}
            isInvalid={!!state.fieldErrors?.name}
            showErrorLabel={showError}
          />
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
        <Button className="w-fit" disabled={isPending}>
          <p>{isPending ? auth("actions.loading") : auth("actions.signUp")}</p>
        </Button>
      </div>
    </form>
  );
}

export { SignUpForm }
