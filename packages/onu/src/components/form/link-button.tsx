"use client"

import * as React from "react"
import { Slot } from "radix-ui"

import { cn } from "../../lib/utils"
import { AppLink } from "../display/_link"
import { Button, type ButtonProps } from "./button"
import { registerEnglish } from "../../i18n/english"
import { form as en_form } from "../../locales/en/form"
import { useI18n } from "../../i18n/use-i18n"

registerEnglish({ form: en_form })

export interface LinkButtonProps
  extends Omit<React.ComponentProps<"a">, "href">, Pick<ButtonProps, "variant" | "size" | "startIcon" | "endIcon"> {
  href: string
  /** Open in a new tab (`target="_blank"`, safe `rel`) and tell screen readers so. */
  external?: boolean
  /** Render as a non-interactive, dimmed link (`aria-disabled`, no `href`). */
  disabled?: boolean
  /**
   * Render the child element as the link: it gets the `href`, classes and icons.
   * With `disabled` only the child's content is rendered, in a dimmed `<a>` with no `href`.
   */
  asChild?: boolean
}

/**
 * A link styled as a button. Renders through the `linkComponent` from
 * `OnuProvider` (Inertia's or Next's `Link`, R16.2), or a plain `<a>`.
 */
export function LinkButton({
  href,
  variant,
  size,
  startIcon,
  endIcon,
  external = false,
  disabled = false,
  asChild = false,
  className,
  children,
  ref,
  ...props
}: LinkButtonProps) {
  const { t } = useI18n()
  const newTab = external ? <span className="sr-only"> {t("form.opensInNewTab")}</span> : null
  const download = props.download != null && props.download !== false
  const native = external || download || props.target === "_blank"
  const Link = asChild ? Slot.Root : native ? "a" : AppLink
  const linkProps = { ...(external && { target: "_blank", rel: "noopener noreferrer" }), ...props }
  if (disabled) {
    delete linkProps.tabIndex
    delete linkProps.onClick
    delete linkProps.onClickCapture
  }

  return (
    <Button
      asChild
      variant={variant}
      size={size}
      startIcon={startIcon}
      endIcon={endIcon ?? (external ? "external-link" : undefined)}
      className={cn(disabled && "pointer-events-none opacity-50", className)}
    >
      {disabled ? (
        <a {...linkProps} ref={ref} role="link" aria-disabled="true">
          {asChild && React.isValidElement<{ children?: React.ReactNode }>(children)
            ? children.props.children
            : children}
          {newTab}
        </a>
      ) : (
        <Link {...linkProps} ref={ref} href={href}>
          {asChild ? <Slot.Slottable>{children}</Slot.Slottable> : children}
          {newTab}
        </Link>
      )}
    </Button>
  )
}
