"use client"

import { Button, type ButtonProps } from "./button"
import { useOnuForm } from "./form"
import { registerEnglish } from "../../i18n/english"
import { form as en_form } from "../../locales/en/form"
import { useI18n } from "../../i18n/use-i18n"

registerEnglish({ form: en_form })

export interface SubmitButtonProps extends Omit<ButtonProps, "type" | "loading"> {
  /** Show the spinner and block submits. Defaults to the enclosing `Form`'s processing state. */
  processing?: boolean
}

/**
 * A submit button that shows a spinner and `aria-busy` while the form is
 * processing, and ignores clicks until it is done (no double submits, §25.9).
 */
export function SubmitButton({ processing: processingProp, children, startIcon, ...props }: SubmitButtonProps) {
  const { t } = useI18n()
  const form = useOnuForm()
  const processing = processingProp ?? form?.processing ?? false
  return (
    <Button type="submit" data-submit="" loading={processing} startIcon={startIcon} {...props}>
      {children ?? t("form.submit")}
    </Button>
  )
}
