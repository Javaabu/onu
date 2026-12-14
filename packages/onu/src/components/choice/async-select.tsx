"use client"

import * as React from "react"
import { useDebouncedValue } from "../../hooks/use-async-search"
import { useFormFieldControl } from "../form/form-field"
import { withFormField, type InputFieldProps } from "../form/with-form-field"
import { ComboboxCore, type ComboboxPresentationProps } from "./_combobox"
import { useChoiceSelection, useOpenState, type SelectionProps } from "./_selection"
import { useQuickCreate, type QuickCreateProps } from "./_create"
import { normalizeOptions, type ChoiceOption, type ChoiceOptionInput } from "./options"
import { registerEnglish } from "../../i18n/english"
import { choice as en_choice } from "../../locales/en/choice"
import { common as en_common } from "../../locales/en/common"
import { useI18n } from "../../i18n/use-i18n"

registerEnglish({ choice: en_choice, common: en_common })

type TriggerProps = Omit<
  React.ComponentProps<"button">,
  "value" | "defaultValue" | "onChange" | "children" | "name" | "disabled" | "className" | "ref"
>

export type AsyncSelectProps = InputFieldProps &
  SelectionProps &
  ComboboxPresentationProps &
  TriggerProps &
  QuickCreateProps & {
    loadOptions: (
      query: string,
      context: { page: number; signal: AbortSignal },
    ) => Promise<{ options: ChoiceOption[]; hasMore: boolean }>
    selectedOptions?: readonly ChoiceOptionInput[]
    debounce?: number
    minChars?: number
    ref?: React.Ref<HTMLButtonElement>
    required?: boolean
    selectAll?: boolean
    max?: number
    maxVisibleChips?: number
  }

export const AsyncSelect = /* @__PURE__ */ withFormField(AsyncSelectControl)

function AsyncSelectControl(props: AsyncSelectProps) {
  const {
    multiple,
    value,
    defaultValue,
    onValueChange,
    onCreate,
    renderCreateDialog,
    onCreated,
    loadOptions,
    selectedOptions,
    debounce,
    minChars = 0,
    selectAll,
    max,
    maxVisibleChips,
    // presentation
    placeholder,
    searchPlaceholder,
    thaana,
    clearable,
    size,
    emptyText,
    renderOption,
    renderValue,
    sheet,
    open: openProp,
    defaultOpen,
    onOpenChange,
    className,
    classNames,
    ref,
    ...rest
  } = props
  const { t } = useI18n()
  const control = useFormFieldControl(rest as Record<string, unknown>) as TriggerProps & {
    name?: string
    required?: boolean
    disabled?: boolean
  }
  const { name, required, disabled: disabledProp, ...triggerProps } = control
  const disabled = disabledProp
  const [open, setOpen] = useOpenState(openProp, defaultOpen, onOpenChange)
  const [query, setQuery] = React.useState("")
  const debounced = useDebouncedValue(query.trim(), debounce)
  const tooShort = query.trim().length < minChars
  const [loaded, setLoaded] = React.useState<ChoiceOption[]>([])
  const [status, setStatus] = React.useState<"loading" | "more" | "done" | "error">("loading")
  const [hasMore, setHasMore] = React.useState(false)
  const next = React.useRef<() => void>(() => {})
  const enabled = open && !disabled && !tooShort && debounced === query.trim()
  const [source, setSource] = React.useState({ enabled, debounced, loadOptions })
  if (source.enabled !== enabled || source.debounced !== debounced || source.loadOptions !== loadOptions) {
    setSource({ enabled, debounced, loadOptions })
    setLoaded([])
    setHasMore(false)
    setStatus("loading")
  }
  React.useEffect(() => {
    if (!enabled) return
    const controller = new AbortController()
    let page = 1
    let busy = false
    async function load() {
      if (busy || controller.signal.aborted) return
      busy = true
      try {
        const result = await loadOptions(debounced, { page, signal: controller.signal })
        if (controller.signal.aborted) return
        setLoaded((previous) =>
          Array.from(new Map([...previous, ...result.options].map((option) => [option.value, option])).values()),
        )
        setHasMore(result.hasMore)
        setStatus("done")
        page++
      } catch {
        if (!controller.signal.aborted) setStatus("error")
      } finally {
        busy = false
      }
    }
    next.current = () => {
      setStatus(page === 1 ? "loading" : "more")
      void load()
    }
    void load()
    return () => controller.abort()
  }, [enabled, debounced, loadOptions])
  const known = React.useMemo(() => [...normalizeOptions(selectedOptions), ...loaded], [selectedOptions, loaded])
  const selection = useChoiceSelection({ multiple, value, defaultValue, onValueChange } as SelectionProps, known)
  const create = useQuickCreate({
    config: { onCreate, renderCreateDialog, onCreated },
    query,
    options: loaded,
    select: (option) => {
      selection.select(option)
      setQuery("")
    },
    close: () => setOpen(false),
    multiple: selection.multiple,
  })
  const options = [...loaded, ...create.created.filter((option) => !loaded.some((o) => o.value === option.value))]
  return (
    <>
      <ComboboxCore
        ref={ref}
        dataSlot="async-select"
        multiple={selection.multiple}
        selected={selection.selected}
        options={tooShort ? [] : options}
        create={create.createItem}
        announcement={create.announcement}
        onToggle={selection.toggle}
        onClear={selection.clear}
        onSelectAll={(opts, select) =>
          selection.setMany(
            select && max !== undefined ? opts.slice(0, Math.max(0, max - selection.values.length)) : opts,
            select,
          )
        }
        query={query}
        onQueryChange={setQuery}
        open={open}
        setOpen={setOpen}
        loading={!tooShort && status === "loading"}
        loadingMore={status === "more"}
        error={!tooShort && status === "error"}
        onRetry={() => next.current()}
        hint={tooShort ? t("choice.typeMore", { count: minChars }) : undefined}
        onReachEnd={hasMore && status === "done" ? () => next.current() : undefined}
        selectAll={selectAll}
        max={max}
        maxVisibleChips={maxVisibleChips}
        triggerProps={triggerProps}
        required={required}
        disabled={disabled}
        name={name}
        placeholder={placeholder}
        searchPlaceholder={searchPlaceholder}
        thaana={thaana}
        clearable={clearable}
        size={size}
        emptyText={emptyText}
        renderOption={renderOption}
        renderValue={renderValue}
        sheet={sheet}
        className={className}
        classNames={classNames}
      />
      {create.dialog}
    </>
  )
}
