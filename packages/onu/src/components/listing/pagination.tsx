"use client"

import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { Icon } from "../../icons/icon"
import { cn } from "../../lib/utils"
import { useLinkComponent } from "../../providers/onu-provider"
import { buttonVariants } from "../../ui/button"
import { useNoun } from "./_shared"
import type { ListingNoun } from "./listing-types"
import { PerPage } from "./per-page"
import { registerEnglish } from "../../i18n/english"
import { common as en_common } from "../../locales/en/common"
import { listing as en_listing } from "../../locales/en/listing"
import { useI18n } from "../../i18n/use-i18n"

registerEnglish({ common: en_common, listing: en_listing })

/** Page numbers to show around the current page, with `null` for a gap. Always the same length once gaps appear. */
export function getPageItems(page: number, lastPage: number, siblings = 1): (number | null)[] {
  const range = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => from + i)
  const slots = siblings * 2 + 5
  if (lastPage <= slots) return range(1, lastPage)
  const left = Math.max(page - siblings, 1)
  const right = Math.min(page + siblings, lastPage)
  const leftGap = left > 2
  const rightGap = right < lastPage - 1
  const edge = 3 + siblings * 2
  if (!leftGap) return [...range(1, edge), null, lastPage]
  if (!rightGap) return [1, null, ...range(lastPage - edge + 1, lastPage)]
  return [1, null, ...range(left, right), null, lastPage]
}

export const paginationVariants = cva("gap-3 @container flex flex-wrap items-center justify-between", {
  variants: {
    size: {
      default: "text-sm",
      sm: "text-xs",
    },
  },
  defaultVariants: { size: "default" },
})

export interface PaginationProps
  extends Omit<React.ComponentProps<"nav">, "onChange">, VariantProps<typeof paginationVariants> {
  /** Current page (1-based). */
  page?: number
  perPage?: number
  /** Total rows. Without it, Next relies on `hasNextPage`. */
  total?: number
  /** For paginators that don't count (Laravel `simplePaginate`). */
  hasNextPage?: boolean
  lastPage?: number
  onPageChange?: (page: number) => void
  /** Show the rows-per-page select. */
  onPerPageChange?: (perPage: number) => void
  perPageOptions?: number[]
  /** Render pages as links. Uses `OnuProvider linkComponent` (e.g. Inertia's `Link`). */
  getPageHref?: (page: number) => string
  /** Show numbered page buttons (Ant-style; the current page is outlined in the brand colour). They collapse to "Page 2 of 13" on phones. Default `true`; `false` shows only Previous / Next with their labels. */
  numbered?: boolean
  /** The "Showing 26–50 of 312 users" text. Default `true`. */
  showSummary?: boolean
  /** What is being listed, for the summary. Default "records". */
  noun?: ListingNoun
  disabled?: boolean
  classNames?: { summary?: string; controls?: string; perPage?: string; pages?: string; button?: string }
}

/**
 * Pagination for listings: a summary ("Showing 26–50 of 312 users"), a
 * rows-per-page select and Previous / Next buttons, with optional numbered pages.
 */
export function Pagination({
  page = 1,
  perPage = 25,
  total,
  hasNextPage,
  lastPage: lastPageProp,
  onPageChange,
  onPerPageChange,
  perPageOptions,
  getPageHref,
  numbered = true,
  showSummary = true,
  noun,
  disabled,
  size,
  className,
  classNames,
  ...props
}: PaginationProps) {
  const { t, locale } = useI18n()
  const Link = useLinkComponent()
  const nounFor = useNoun(noun)
  const format = new Intl.NumberFormat(locale.numberLocale)

  const lastPage = lastPageProp ?? (total !== undefined ? Math.max(1, Math.ceil(total / perPage)) : undefined)
  const isFirst = page <= 1
  const isLast = lastPage !== undefined ? page >= lastPage : !hasNextPage

  const from = total === 0 ? 0 : (page - 1) * perPage + 1
  const to = total !== undefined ? Math.min(page * perPage, total) : page * perPage

  let summary: string
  if (total === 0) summary = t("listing.showingNone", { noun: nounFor(0) })
  else if (total !== undefined)
    summary = t("listing.showingRange", {
      from: format.format(from),
      to: format.format(to),
      total: format.format(total),
      noun: nounFor(total),
    })
  else summary = t("listing.page", { page: format.format(page) })

  const hrefFor = (target: number) => {
    if (target === page) return undefined
    if (getPageHref) return getPageHref(target)
    return undefined
  }

  const go = (target: number) => (event: React.MouseEvent) => {
    if (!onPageChange) return
    if (event.metaKey || event.ctrlKey || event.shiftKey) return
    event.preventDefault()
    onPageChange(target)
  }

  const pageButton = ({
    target,
    isDisabled,
    children,
    label,
    current,
    extra,
  }: {
    target: number
    isDisabled?: boolean
    children: React.ReactNode
    label?: string
    current?: boolean
    extra?: string
  }) => {
    // Ant pagination items: 32px, 6px corners, no border; the current page is outlined in the brand colour.
    const classes = cn(
      buttonVariants({ variant: "ghost", size: "default" }),
      "min-w-8 px-1.5 touch:min-h-11 touch:min-w-11 tabular-nums",
      current &&
        "font-semibold border-primary bg-card text-primary-7 hover:bg-card hover:text-primary-7 dark:text-primary-7",
      classNames?.button,
      extra,
    )
    const href = hrefFor(target)
    if (href && !isDisabled && !disabled) {
      return (
        <Link href={href} className={classes} aria-label={label} onClick={go(target)}>
          {children}
        </Link>
      )
    }
    return (
      <button
        type="button"
        className={classes}
        aria-label={label}
        aria-current={current ? "page" : undefined}
        disabled={isDisabled || disabled}
        onClick={current ? undefined : () => onPageChange?.(target)}
      >
        {children}
      </button>
    )
  }

  return (
    <nav
      aria-label={t("common.pagination")}
      data-slot="pagination"
      className={cn(paginationVariants({ size }), className)}
      {...props}
    >
      {showSummary ? (
        <p
          className={cn("text-muted-foreground tabular-nums", classNames?.summary)}
          data-slot="pagination-summary"
          aria-live="polite"
        >
          {summary}
        </p>
      ) : null}
      <div className={cn("gap-x-4 gap-y-2 ms-auto flex flex-wrap items-center", classNames?.controls)}>
        <ul className={cn("gap-2 flex items-center", classNames?.pages)} data-slot="pagination-pages">
          <li>
            {pageButton({
              target: page - 1,
              isDisabled: isFirst,
              label: t("common.goToPreviousPage"),
              children: (
                <>
                  <Icon name="chevron-left" />
                  {numbered && lastPage !== undefined ? null : (
                    <span className="@sm:inline hidden">{t("listing.previous")}</span>
                  )}
                </>
              ),
            })}
          </li>
          {numbered && lastPage !== undefined ? (
            <>
              {getPageItems(page, lastPage).map((item, index) =>
                item === null ? (
                  <li key={`gap-${index}`} aria-hidden="true" className="@md:flex px-1 hidden text-muted-foreground">
                    <Icon name="more" />
                  </li>
                ) : (
                  <li key={item} className="@md:list-item hidden">
                    {pageButton({
                      target: item,
                      current: item === page,
                      label:
                        item === page
                          ? t("listing.currentPage", { page: format.format(item) })
                          : t("listing.goToPage", { page: format.format(item) }),
                      children: format.format(item),
                    })}
                  </li>
                ),
              )}
              <li className="@md:hidden px-2 text-muted-foreground tabular-nums" aria-current="page">
                {t("listing.pageOf", { page: format.format(page), pages: format.format(lastPage) })}
              </li>
            </>
          ) : null}
          <li>
            {pageButton({
              target: page + 1,
              isDisabled: isLast,
              label: t("common.goToNextPage"),
              children: (
                <>
                  {numbered && lastPage !== undefined ? null : (
                    <span className="@sm:inline hidden">{t("listing.next")}</span>
                  )}
                  <Icon name="chevron-right" />
                </>
              ),
            })}
          </li>
        </ul>
        {onPerPageChange ? (
          <PerPage
            value={perPage}
            onValueChange={onPerPageChange}
            options={perPageOptions}
            disabled={disabled}
            className={classNames?.perPage}
          />
        ) : null}
      </div>
    </nav>
  )
}
