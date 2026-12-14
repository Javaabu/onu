"use client"
import { SampleFormField as FormField } from "../../../components/sample-form"

import { PasswordInput, TextInput } from "@javaabu/onu"

import { AuthLink, AuthShell, str, type AuthFormProps } from "./_auth-shell"
import { useAuthText } from "./text"

export interface ResetPasswordValues {
  token: string
  email: string
  password: string
  password_confirmation: string
}

export interface ResetPasswordFormProps extends AuthFormProps<ResetPasswordValues> {
  /** The reset token from the emailed link; sent as a hidden `token` field. */
  token: string
  /** Lock the email field (it usually comes from the link). Default `false`. */
  emailReadOnly?: boolean
  signInHref?: string
}

/** Sets a new password from an emailed reset link. */
export function ResetPasswordForm({
  token,
  emailReadOnly = false,
  signInHref,
  title,
  description,
  defaultValues,
  submitLabel,
  extraFields,
  ...props
}: ResetPasswordFormProps) {
  const t = useAuthText()
  return (
    <AuthShell<ResetPasswordValues>
      title={title ?? t("resetTitle")}
      description={description ?? t("resetDescription")}
      toValues={(v) => ({
        token: str(v, "token"),
        email: str(v, "email"),
        password: str(v, "password"),
        password_confirmation: str(v, "password_confirmation"),
      })}
      submit={submitLabel ?? t("resetPassword")}
      after={
        signInHref ? (
          <p className="text-sm text-center">
            <AuthLink href={signInHref}>{t("backToSignIn")}</AuthLink>
          </p>
        ) : null
      }
      {...props}
    >
      <input type="hidden" name="token" value={token} />
      <FormField label={t("email")} name="email" required>
        <TextInput
          type="email"
          autoComplete="email"
          inputMode="email"
          dir="ltr"
          readOnly={emailReadOnly}
          defaultValue={defaultValues?.email}
        />
      </FormField>
      <FormField label={t("newPassword")} name="password" required>
        <PasswordInput autoComplete="new-password" />
      </FormField>
      <FormField label={t("confirmPassword")} name="password_confirmation" required>
        <PasswordInput autoComplete="new-password" />
      </FormField>
      {extraFields}
    </AuthShell>
  )
}
