"use client"

import * as React from "react"
import { ArrowDownIcon, ArrowUpIcon, ChevronDownIcon, CopyIcon, PlusIcon, TrashIcon } from "lucide-react"

import { registerEnglish } from "../../i18n/english"
import { useI18n } from "../../i18n/use-i18n"
import { Icon } from "../../icons/icon"
import { cn } from "../../lib/utils"
import { form as en_form } from "../../locales/en/form"
import { Button } from "./button"
import { useFormDisabled } from "./form-context"

registerEnglish({ form: en_form })

export interface RepeatingGroupRow<T> {
  item: T
  index: number
}

export interface RepeatingGroupProps<T> extends Omit<
  React.ComponentProps<"div">,
  "children" | "defaultValue" | "onChange"
> {
  /** Current rows. The caller supplies the new rows after each action. */
  items: readonly T[]
  /** Stable identity across edits and moves. Defaults to item.id, then the index. */
  getKey?: (item: T, index: number) => React.Key
  children: (row: RepeatingGroupRow<T>) => React.ReactNode
  /** Each action is shown only when its callback is present. */
  onAdd?: () => void
  onRemove?: (index: number) => void
  onMove?: (from: number, to: number) => void
  onDuplicate?: (index: number) => void
  canAdd?: boolean
  canRemove?: boolean
  canDuplicate?: boolean
  /** Let users hide each row's content without unmounting it. */
  collapsible?: boolean
  label?: React.ReactNode
  limitsText?: React.ReactNode
  /** Return null to hide the visible title. */
  itemLabel?: (index: number, item: T) => React.ReactNode
  addLabel?: React.ReactNode
  emptyText?: React.ReactNode
  disabled?: boolean
  classNames?: { header?: string; list?: string; row?: string; rowHeader?: string; actions?: string; add?: string }
}

function defaultKey(item: unknown, index: number): React.Key {
  const id = (item as { id?: unknown } | null)?.id
  return typeof id === "string" || typeof id === "number" ? id : index
}

type Action = "add" | "remove" | "up" | "down" | "duplicate"

function focusRow(row: HTMLElement, action: Action) {
  const actions = row.querySelector(':scope > [data-slot="repeating-group-actions"]')
  const target =
    action === "up" || action === "down"
      ? (actions?.querySelector<HTMLElement>(`[data-row-action=${action}]:enabled`) ??
        actions?.querySelector<HTMLElement>("[data-row-action]:enabled"))
      : Array.from(
          row.querySelectorAll<HTMLElement>(
            "input:not([type=hidden]), select, textarea, [role=combobox], button:not([data-row-action]), [contenteditable=true]",
          ),
        ).find((el) => !el.matches(":disabled") && !el.closest("[hidden], [inert], [aria-hidden=true]"))
  const fallback = row.querySelector<HTMLElement>("[data-row-action]:enabled")
  ;(target ?? fallback ?? row).focus()
}

interface RowContentProps {
  title: React.ReactNode
  label: string
  collapsible: boolean
  className?: string
  children: React.ReactNode
}

/** Disclosure state follows the keyed row even when its position changes. */
function RowContent({ title, label, collapsible, className, children }: RowContentProps) {
  const [collapsed, setCollapsed] = React.useState(false)
  const open = !collapsible || !collapsed
  const id = React.useId()
  const content = React.useRef<HTMLDivElement>(null)
  React.useEffect(() => {
    const el = content.current
    if (!el || open) return
    const reveal = () => setCollapsed(false)
    el.addEventListener("onu:reveal", reveal)
    return () => el.removeEventListener("onu:reveal", reveal)
  }, [open])

  const heading = cn("text-xs font-medium tracking-wide text-muted-foreground uppercase tabular-nums", className)
  return (
    <div className="gap-3 min-w-0 grid">
      {collapsible ? (
        <button
          type="button"
          data-row-action="toggle"
          aria-expanded={open}
          aria-controls={id}
          onClick={() => setCollapsed(!collapsed)}
          className={cn(
            "gap-2 touch:min-h-11 flex items-center rounded-md text-start outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
            heading,
          )}
        >
          <Icon name="chevron-down" fallback={ChevronDownIcon} className={cn("size-4", open && "rotate-180")} />
          {title ?? <span className="sr-only">{label}</span>}
        </button>
      ) : title !== null ? (
        <div className={heading}>{title}</div>
      ) : null}
      <div id={id} ref={content} hidden={!open} onInvalidCapture={() => setCollapsed(false)} className="min-w-0">
        {children}
      </div>
    </div>
  )
}

/** Renders a supplied collection. The owner decides which actions are available and how they affect the rows. */
export function RepeatingGroup<T>({
  items,
  getKey = defaultKey,
  children,
  onAdd,
  onRemove,
  onMove,
  onDuplicate,
  canAdd = true,
  canRemove = true,
  canDuplicate = true,
  collapsible = false,
  label,
  limitsText,
  itemLabel,
  addLabel,
  emptyText,
  disabled: disabledProp,
  className,
  classNames,
  ...props
}: RepeatingGroupProps<T>) {
  const { t } = useI18n()
  const formDisabled = useFormDisabled()
  const disabled = disabledProp ?? formDisabled
  const listRef = React.useRef<HTMLOListElement>(null)
  const addRef = React.useRef<HTMLButtonElement>(null)
  const statusRef = React.useRef<HTMLDivElement>(null)
  const labelId = React.useId()
  const keys = items.map(getKey)
  const pending = React.useRef<{ action: Action; index: number; before: React.Key[] } | null>(null)

  function request(action: Action, index: number) {
    pending.current = { action, index, before: keys }
    switch (action) {
      case "add":
        return onAdd?.()
      case "remove":
        return onRemove?.(index)
      case "duplicate":
        return onDuplicate?.(index)
      case "up":
        return onMove?.(index, index - 1)
      case "down":
        return onMove?.(index, index + 1)
    }
  }

  // Wait for the caller's actual change. A request alone is not a successful action.
  React.useEffect(() => {
    const change = pending.current
    if (!change) return
    pending.current = null
    const { action, index, before } = change
    let target: number
    let message: string
    if (action === "add" || action === "duplicate") {
      if (keys.length !== before.length + 1) return
      target = keys.findIndex((key, i) => key !== before[i])
      message = t(action === "add" ? "form.itemAdded" : "form.itemDuplicated", { index: target + 1 })
    } else if (action === "remove") {
      if (keys.length !== before.length - 1) return
      target = Math.min(index, keys.length - 1)
      message = t("form.itemRemoved", { index: index + 1 })
    } else {
      target = action === "up" ? index - 1 : index + 1
      if (keys[target] !== before[index]) return
      message = t("form.itemMoved", { index: target + 1 })
    }
    statusRef.current?.replaceChildren(message)
    const row = listRef.current?.children[target] as HTMLElement | undefined
    if (row) focusRow(row, action)
    else if (addRef.current && !addRef.current.disabled) addRef.current.focus()
    else listRef.current?.parentElement?.focus()
  }, [keys, t])

  return (
    <div
      role="group"
      tabIndex={-1}
      aria-labelledby={label ? labelId : undefined}
      data-slot="repeating-group"
      data-disabled={disabled || undefined}
      className={cn("gap-3 min-w-0 @container/repeating-group grid", className)}
      {...props}
    >
      {label || limitsText ? (
        <div className={cn("gap-2 flex flex-wrap items-baseline justify-between", classNames?.header)}>
          {label ? (
            <div id={labelId} className="text-sm font-medium">
              {label}
            </div>
          ) : null}
          {limitsText ? <div className="text-xs text-muted-foreground">{limitsText}</div> : null}
        </div>
      ) : null}

      {items.length === 0 ? (
        <p className="p-4 text-sm rounded-lg border border-dashed border-border text-center text-muted-foreground">
          {emptyText ?? t("form.noItems")}
        </p>
      ) : null}

      <ol ref={listRef} className={cn("gap-3 grid", classNames?.list)} hidden={items.length === 0}>
        {items.map((item, index) => {
          const position = { index: index + 1 }
          const fallback = t("form.itemLabel", position)
          const title = itemLabel ? itemLabel(index, item) : fallback
          return (
            <li
              key={keys[index]}
              tabIndex={-1}
              data-slot="repeating-group-row"
              aria-label={typeof title === "string" ? title : fallback}
              className={cn(
                "gap-3 p-3 @lg/repeating-group:grid-cols-[minmax(0,1fr)_auto] @lg/repeating-group:items-start grid rounded-lg border border-border bg-card",
                classNames?.row,
              )}
            >
              <RowContent title={title} label={fallback} collapsible={collapsible} className={classNames?.rowHeader}>
                {children({ item, index })}
              </RowContent>
              {onMove || onDuplicate || onRemove ? (
                <div
                  data-slot="repeating-group-actions"
                  className={cn(
                    "gap-1 @lg/repeating-group:flex-col @lg/repeating-group:justify-start flex flex-wrap items-center justify-end",
                    classNames?.actions,
                  )}
                >
                  {onMove ? (
                    <>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        data-row-action="up"
                        aria-label={t("form.moveItemUp", position)}
                        title={t("form.moveItemUp", position)}
                        disabled={disabled || index === 0}
                        onClick={() => request("up", index)}
                        startIcon={<Icon name="arrow-up" fallback={ArrowUpIcon} />}
                      />
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        data-row-action="down"
                        aria-label={t("form.moveItemDown", position)}
                        title={t("form.moveItemDown", position)}
                        disabled={disabled || index === items.length - 1}
                        onClick={() => request("down", index)}
                        startIcon={<Icon name="arrow-down" fallback={ArrowDownIcon} />}
                      />
                    </>
                  ) : null}
                  {onDuplicate ? (
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      data-row-action="duplicate"
                      aria-label={t("form.duplicateItem", position)}
                      title={t("form.duplicateItem", position)}
                      disabled={disabled || !canDuplicate}
                      onClick={() => request("duplicate", index)}
                      startIcon={<Icon name="copy" fallback={CopyIcon} />}
                    />
                  ) : null}
                  {onRemove ? (
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      data-row-action="remove"
                      aria-label={t("form.removeItem", position)}
                      title={t("form.removeItem", position)}
                      disabled={disabled || !canRemove}
                      onClick={() => request("remove", index)}
                      startIcon={<Icon name="trash" fallback={TrashIcon} />}
                      className="text-destructive hover:text-destructive"
                    />
                  ) : null}
                </div>
              ) : null}
            </li>
          )
        })}
      </ol>

      {onAdd ? (
        <div>
          <Button
            ref={addRef}
            variant="outline"
            startIcon={<Icon name="add" fallback={PlusIcon} />}
            disabled={disabled || !canAdd}
            onClick={() => request("add", items.length)}
            className={cn("touch:min-h-11", classNames?.add)}
          >
            {addLabel ?? t("form.addItem")}
          </Button>
        </div>
      ) : null}

      <div ref={statusRef} aria-live="polite" role="status" className="sr-only" />
    </div>
  )
}
