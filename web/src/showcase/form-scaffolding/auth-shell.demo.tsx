import { ResetPasswordForm } from "../../pages/auth/forms/reset-password-form"
import { ForgotPasswordForm } from "../../pages/auth/forms/forgot-password-form"
import { RegisterForm } from "../../pages/auth/forms/register-form"
import { SignInForm } from "../../pages/auth/forms/sign-in-form"
import * as React from "react"
import { LinkButton, type FormErrors } from "@javaabu/onu"

import { DemoPage, DemoSection } from "../../components/demo"

export const meta = {
  title: "Auth shell",
  group: "Form scaffolding",
  order: 20,
  description: "Authentication layouts with application-owned forms, branding and links.",
}

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))

function Logo() {
  return (
    <div className="size-10 text-lg font-bold grid place-items-center rounded-xl bg-primary text-primary-foreground">
      ޖ
    </div>
  )
}

export default function AuthFormsDemo() {
  const [errors, setErrors] = React.useState<FormErrors | null>(null)
  const [registerErrors, setRegisterErrors] = React.useState<FormErrors>({})
  const [processing, setProcessing] = React.useState(false)
  const [sent, setSent] = React.useState(false)

  return (
    <DemoPage>
      <DemoSection
        title="Sign in"
        description="Any password other than ‘secret’ fails (Inertia-style errors/processing props)."
        className="grid"
      >
        <SignInForm
          logo={<Logo />}
          errors={errors}
          processing={processing}
          forgotPasswordHref="#/components/form-scaffolding/auth-shell"
          registerHref="#/components/form-scaffolding/auth-shell"
          sso={
            <LinkButton href="#/components/form-scaffolding/auth-shell" variant="outline" className="w-full">
              Sign in with eFaas
            </LinkButton>
          }
          onSubmit={async ({ password }) => {
            setErrors(null)
            setProcessing(true)
            await wait(1000)
            setProcessing(false)
            if (password !== "secret") setErrors({ email: ["These credentials do not match our records."] })
          }}
        />
      </DemoSection>

      <DemoSection title="Register" description="Submitting shows an email error." className="grid">
        <RegisterForm
          errors={registerErrors}
          signInHref="#/components/form-scaffolding/auth-shell"
          termsHref="#/components/form-scaffolding/auth-shell"
          onSubmit={async () => {
            await wait(800)
            setRegisterErrors({ email: ["The email has already been taken."] })
          }}
        />
      </DemoSection>

      <DemoSection title="Forgot password" className="grid">
        <ForgotPasswordForm
          signInHref="#/components/form-scaffolding/auth-shell"
          status={sent ? "We have emailed your password reset link." : undefined}
          onSubmit={async () => {
            await wait(800)
            setSent(true)
          }}
        />
      </DemoSection>

      <DemoSection title="Reset password" className="grid">
        <ResetPasswordForm
          token="demo-token"
          emailReadOnly
          defaultValues={{ email: "mariyam@example.mv" }}
          onSubmit={() => wait(800)}
        />
      </DemoSection>
    </DemoPage>
  )
}
