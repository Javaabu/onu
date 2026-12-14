"use client"
import { SampleFormField as FormField } from "../../../components/sample-form"

import { TextInput } from "@javaabu/onu"

import { AuthLink, AuthShell, str, type AuthFormProps } from "./_auth-shell"
import { useAuthText } from "./text"

export interface ForgotPasswordValues {
  email: string
}

export interface ForgotPasswordFormProps extends AuthFormProps<ForgotPasswordValues> {
  /** Link back to sign in. */
  signInHref?: string
}

/** Asks for an email to send a password reset link to. Pass `status` once the link is sent. */
export function ForgotPasswordForm({
  signInHref,
  title,
  description,
  defaultValues,
  submitLabel,
  extraFields,
  ...props
}: ForgotPasswordFormProps) {
  const t = useAuthText()
  return (
    <AuthShell<ForgotPasswordValues>
      title={title ?? t("forgotTitle")}
      description={description ?? t("forgotDescription")}
      toValues={(v) => ({ email: str(v, "email") })}
      submit={submitLabel ?? t("sendResetLink")}
      after={
        signInHref ? (
          <p className="text-sm text-center">
            <AuthLink href={signInHref}>{t("backToSignIn")}</AuthLink>
          </p>
        ) : null
      }
      {...props}
    >
      <FormField label={t("email")} name="email" required>
        <TextInput type="email" autoComplete="email" inputMode="email" dir="ltr" defaultValue={defaultValues?.email} />
      </FormField>
      {extraFields}
    </AuthShell>
  )
}
