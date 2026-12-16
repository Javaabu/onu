---
title: Async select
---

`AsyncSelect` calls the supplied loader when the list opens and when the search changes. Page numbering starts at one. Return `hasMore: true` to load another page on scroll. Forward the abort signal to a network request when using one.

```tsx
<AsyncSelect name="island" label="Island" loadOptions={loadOptions} required />
```

## Props

Pass `label`, `help` and `error` directly to render a [form field](../form-scaffolding/form-field). It also accepts `required`, `labelLayout`, `labelAside` and `hideLabel`.

| Prop | Type | Purpose |
| --- | --- | --- |
| loadOptions | (query: string, context: { page: number; signal: AbortSignal }) => Promise<{ options: ChoiceOption[]; hasMore: boolean }> | Required loader |
| selectedOptions | readonly ChoiceOptionInput[] | Labels for existing selections |
| debounce / minChars | number | Delay in milliseconds (300) and minimum trimmed query length (0) |
| multiple | boolean | Choose several options |
| value / defaultValue | string, null or string[] | Controlled or initial selection |
| onValueChange | (value, option) => void | Receives one value and option or arrays in multiple mode |
| name / required / disabled | string / boolean / boolean | Native form integration |
| max / maxVisibleChips | number | Selection and chip limits |
| selectAll / clearable | boolean | Show selection controls |
| placeholder / searchPlaceholder / emptyText | string | Override translated text |
| renderOption / renderValue | ComboboxPresentationProps callbacks | Customize list rows and trigger content |
| open / defaultOpen / onOpenChange | boolean / boolean / (open: boolean) => void | Manage disclosure |
| [thaana](../guides/thaana) / size / sheet / className / classNames | ComboboxPresentationProps | Shared searchable select presentation |
| onCreate / renderCreateDialog / onCreated | QuickCreateProps callbacks | Create an option inline or in an application dialog |
| ref | React.Ref<HTMLButtonElement> | Trigger ref |

Additional button attributes apply to the trigger. Multiple values submit as repeated bracketed names.

## Accessibility

Supply a visible `label` or an accessible name. Keyboard users can open the list, search, move through options and select with Enter. Loading, empty and failure messages use the current locale. Retry repeats the failed page.
