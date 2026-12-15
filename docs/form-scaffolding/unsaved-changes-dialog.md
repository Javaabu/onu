---
title: UnsavedChangesDialog
sidebar_position: 14
---

Ask the user whether to leave an edited page. The application decides when to open the dialog and what to do after a choice.

```tsx
import { UnsavedChangesDialog } from "@javaabu/onu"

<UnsavedChangesDialog open={open} onStay={() => setOpen(false)} onLeave={leavePage} />
```

## Props

| Prop | Type | Description |
| --- | --- | --- |
| `open` | `boolean` | Controls visibility. |
| `onStay` | `() => void` | Stay on page or Escape. |
| `onLeave` | `() => void` | Leave the page. |
| `title`, `message` | `ReactNode` | Override the translated title and description. |
| `className` | `string` | Styles the dialog content. |

## Migration

Import `useUnsavedChangesGuard` from `@javaabu/forms`. With its Onu adapter the hook renders this dialog for you. Use `<Form guard>` for automatic tracking or `<Form saveBar>` to include save actions. Standalone Onu [SaveBar](./save-bar) no longer intercepts navigation.

## Accessibility

The alert dialog announces its title and description, traps focus, and restores focus when closed. Escape chooses **Stay on page**.
