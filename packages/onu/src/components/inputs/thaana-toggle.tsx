"use client"

import type { ThaanaKeyboardOptions } from "../../thaana/attach"
import { LiveRegion } from "../../a11y/live-region"
import { cn } from "../../lib/utils"
import { registerEnglish } from "../../i18n/english"
import { thaana as en_thaana } from "../../locales/en/thaana"
import { useI18n } from "../../i18n/use-i18n"

registerEnglish({ thaana: en_thaana })

export interface ThaanaToggleProps extends Omit<React.ComponentProps<"button">, "onToggle"> {
  toggleShortcut?: ThaanaKeyboardOptions["toggleShortcut"]
  enabled: boolean
  onToggle: () => void
  classNames?: { root?: string; label?: string }
}

/**
 * Switches a field between Thaana and Latin typing (R13.5). Shows the mode
 * that is active ("ދ" or "A"); the state is exposed with `aria-pressed`, and
 * the change is announced through a polite live region.
 */
export function ThaanaToggle({
  enabled,
  onToggle,
  toggleShortcut,
  className,
  classNames,
  ...props
}: ThaanaToggleProps) {
  const { t } = useI18n()
  return (
    <>
      <button
        data-slot="thaana-toggle"
        aria-pressed={enabled}
        aria-label={t("thaana.toggle")}
        title={toggleShortcut === undefined ? `${t("thaana.toggle")} (Alt+Shift+T)` : t("thaana.toggle")}
        onClick={onToggle}
        onMouseDown={(e) => e.preventDefault()}
        className={cn(
          "h-6 min-w-6 px-1 text-xs font-medium inline-flex items-center justify-center rounded-md text-muted-foreground",
          "hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none",
          "touch:min-h-11 touch:min-w-11",
          classNames?.root,
          className,
        )}
        {...props}
        type="button"
      >
        <span lang={enabled ? "dv" : "en"} aria-hidden="true" className={classNames?.label}>
          {enabled ? "ދ" : "A"}
        </span>
      </button>
      <LiveRegion>{enabled ? t("thaana.on") : t("thaana.off")}</LiveRegion>
    </>
  )
}
