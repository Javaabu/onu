"use client"

import * as React from "react"
import slugify from "@sindresorhus/slugify"

import { LiveRegion } from "../../a11y/live-region"
import { Icon } from "../../icons/icon"
import { cn } from "../../lib/utils"
import { InputGroupButton } from "../../ui/input-group"
import { thaanaToLatin } from "./_thaana-latin"
import { useMergedRef } from "../../hooks/use-merged-ref"
import { TextInput, type TextInputControlProps } from "./text-input"
import { useFormFieldControl } from "../form/form-field"
import { type InputFieldProps, withFormField } from "../form/with-form-field"
import { registerEnglish } from "../../i18n/english"
import { input as en_input } from "../../locales/en/input"
import { useControllableState } from "../../hooks/use-controllable-state"
import { useI18n } from "../../i18n/use-i18n"

registerEnglish({ input: en_input })

export { thaanaToLatin }

export interface ToSlugOptions {
  separator?: string
  /**
   * Keep a word break at the end (a trailing space, the separator or any other
   * character that would become one) as a trailing separator, for normalising
   * while the user types.
   */
  preserveTrailing?: boolean
}

/**
 * Turns any text into a URL slug. Thaana is transliterated to Latin first
 * (`މާލެ ސިޓީ` → `maale-sitee`), then `@sindresorhus/slugify` handles accents,
 * symbols and spacing.
 */
export function toSlug(text: string, { separator = "-", preserveTrailing = false }: ToSlugOptions = {}): string {
  const latin = thaanaToLatin(text)
  const slug = slugify(latin, { separator })
  // The text ends in a word break if one more letter would land after a separator.
  if (preserveTrailing && slug && slugify(`${latin}a`, { separator }) === `${slug}${separator}a`) {
    return slug + separator
  }
  return slug
}

export interface SlugInputProps
  extends
    InputFieldProps,
    Omit<TextInputControlProps, "thaana" | "thaanaToggle" | "value" | "defaultValue" | "prefix"> {
  /** Text the slug is generated from, usually the title field's value. */
  source?: string
  /** Controlled slug. */
  value?: string
  defaultValue?: string
  onValueChange?: (slug: string) => void
  /**
   * Generate the slug from `source` (locked) or let the user edit it. Defaults
   * to automatic when there is no initial value, and manual when editing an
   * existing record so its URL does not change by accident.
   */
  auto?: boolean
  defaultAuto?: boolean
  onAutoChange?: (auto: boolean) => void
  /** URL shown before the slug in the preview, e.g. `https://example.mv/news/`. */
  prefix?: string
  /** Word separator. Default `"-"`. */
  separator?: string
  /** Custom slug function. Defaults to `toSlug`. */
  slugify?: (text: string) => string
  classNames?: TextInputControlProps["classNames"] & { wrapper?: string; toggle?: string; preview?: string }
}

/**
 * Slug generator: follows a source value (e.g. the title) while locked, can be
 * unlocked to edit by hand, and shows a URL preview. Works with Thaana titles.
 */
export const SlugInput = /* @__PURE__ */ withFormField(SlugInputControl)

function SlugInputControl({
  source,
  value: valueProp,
  defaultValue,
  onValueChange,
  auto: autoProp,
  defaultAuto,
  onAutoChange,
  prefix,
  separator = "-",
  slugify: slugifyProp,
  className,
  classNames,
  onChange,
  onBlur,
  endAddon,
  ref,
  "aria-describedby": describedBy,
  ...props
}: SlugInputProps) {
  const { t } = useI18n()
  const { disabled } = useFormFieldControl({ disabled: props.disabled })
  const local = React.useRef<HTMLInputElement>(null)
  const merged = useMergedRef(local, ref)
  const previewId = React.useId()
  const make = React.useCallback(
    (text: string, typing = false) =>
      slugifyProp ? slugifyProp(text) : toSlug(text, { separator, preserveTrailing: typing }),
    [slugifyProp, separator],
  )
  const initial = valueProp ?? defaultValue
  const [locked, setAuto] = useControllableState(autoProp, defaultAuto ?? !initial, onAutoChange)
  const auto = source !== undefined && locked
  const [slug, setSlug] = useControllableState(valueProp, defaultValue ?? (auto ? make(source) : ""), onValueChange)
  const [announce, setAnnounce] = React.useState<string | null>(null)

  const generated = source === undefined ? "" : make(source)
  React.useEffect(() => {
    if (auto && generated !== slug) setSlug(generated)
  }, [auto, generated, slug, setSlug])

  const toggle = () => {
    const next = !auto
    setAuto(next)
    setAnnounce(next ? t("input.slugAutoOn") : t("input.slugAutoOff"))
    if (next) setSlug(generated)
    else local.current?.focus()
  }

  return (
    <div data-slot="slug-input" className={cn("gap-1.5 grid", classNames?.wrapper, className)}>
      <TextInput
        ref={merged}
        value={slug}
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
        classNames={classNames}
        className={classNames?.root}
        aria-describedby={[describedBy, prefix ? previewId : null].filter(Boolean).join(" ") || undefined}
        onChange={(e) => {
          if (auto) {
            setAuto(false)
            setAnnounce(t("input.slugAutoOff"))
          }
          setSlug(make(e.target.value, true))
          onChange?.(e)
        }}
        onBlur={(e) => {
          if (!props.readOnly && !auto) {
            const clean = make(slug)
            if (clean !== slug) setSlug(clean)
          }
          onBlur?.(e)
        }}
        endAddon={
          <>
            {endAddon}
            {props.readOnly || source === undefined ? null : (
              <InputGroupButton
                size="icon-xs"
                data-part="slug-toggle"
                aria-label={t("input.slugAuto")}
                aria-pressed={auto}
                title={t("input.slugAuto")}
                disabled={disabled}
                onClick={toggle}
                className={cn("touch:size-11", classNames?.toggle)}
              >
                <Icon name={auto ? "lock" : "unlock"} />
              </InputGroupButton>
            )}
          </>
        }
        {...props}
        data-auto={auto || undefined}
        dir="ltr"
      />
      {prefix ? (
        <p
          id={previewId}
          dir="ltr"
          data-slot="slug-preview"
          className={cn("text-xs min-w-0 truncate text-start text-muted-foreground", classNames?.preview)}
        >
          <span className="sr-only">{t("input.slugPreview")}: </span>
          {prefix}
          <span className="font-medium text-foreground">{slug}</span>
        </p>
      ) : null}
      <LiveRegion>{announce}</LiveRegion>
    </div>
  )
}
