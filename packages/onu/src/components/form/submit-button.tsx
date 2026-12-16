"use client"

import { Button, type ButtonProps } from "./button"
import { registerEnglish } from "../../i18n/english"
import { form as en_form } from "../../locales/en/form"
import { useI18n } from "../../i18n/use-i18n"

registerEnglish({ form: en_form })

export interface SubmitButtonProps extends Omit<ButtonProps, "type" | "loading"> {
  /** Show the spinner and ignore clicks on this button. */
  processing?: boolean
}

/**
 * A submit button that shows a spinner and `aria-busy` while the form is
 * processing. Guard against duplicate requests in the form submit handler.
 */
export function SubmitButton({ processing = false, children, ...props }: SubmitButtonProps) {
  const { t } = useI18n()
  return (
    <Button type="submit" data-submit="" loading={processing} {...props}>
      {children ?? t("form.submit")}
    </Button>
  )
}
