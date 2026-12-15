---
title: AdditionalFilesUpload
sidebar_position: 6
---

Displays existing and newly picked attachments. The owner supplies the current selection, resolves capacity and handles each action. For a form that manages this state and submits nested fields, use the React Forms integration.

```tsx
import { AdditionalFilesUpload } from "@javaabu/forms/onu"

<AdditionalFilesUpload
  name="attachments"
  label="Attachments"
  existing={[{ id: 11, name: "Lease agreement.pdf", url: "/media/11", size: 482_000 }]}
  maxFiles={6}
  thaana
/>
```

## Controlled Onu component

For custom layouts, pass the actions from `useAttachments` or supply your own callbacks. The Onu component renders the picker and metadata fields. The caller serializes the chosen files and removal ids on submission.

```tsx
import { AdditionalFilesUpload } from "@javaabu/onu"
import { useAttachments } from "@javaabu/forms"

function AttachmentEditor() {
  const existing = [{ id: 11, name: "Lease agreement.pdf" }]
  const { total, ...actions } = useAttachments({ name: "attachments", existing, maxFiles: 6 })
  return <AdditionalFilesUpload label={`Attachments (${total})`} existing={existing} {...actions} />
}
```

`value.removed` holds the ids of existing files marked for deletion. Each entry of `value.added` contains `{ key, file, name, description }`. Keep each key stable across edits. Onu disables each action whose handler is missing, including the picker when `onAddFiles` is absent. Without `onUpdateAdded`, the text fields are read-only.

## Props

Supports the [shared field props](../form-scaffolding/form-field) including `label`, `help`, `error`, `labelLayout`, `hideLabel` and `labelAside`.

| Prop                                       | Type                                    | Default | Description                                                     |
| ------------------------------------------ | --------------------------------------- | ------- | --------------------------------------------------------------- |
| `existing`                                 | `ExistingAttachment[]`                  | `[]`    | `{ id, name, url?, size?, type?, thumbnailUrl?, description? }` |
| `value`                                    | `AdditionalFilesValue`                  |         | Controlled value                                                |
| `onAddFiles` | `(files: File[]) => void` | | Accepted picks |
| `onToggleRemoved` | `(id: string \| number) => void` | | Mark or restore a saved attachment |
| `onRemoveAdded` | `(key: string) => void` | | Remove a new attachment |
| `onUpdateAdded` | `(key, patch) => void` | | Report a display name or description edit |
| `withName`                                 | `boolean`                               | `true`  | Ask for a display name per new file                             |
| `withDescription`                          | `boolean`                               | `true`  | Ask for a description per new file                              |
| `thaana`                                   | `boolean \| ThaanaOptions`              |         | Thaana typing in the name and description fields                |
| `accept`, `maxSize`, `minSize`, `onReject` |                                         |         | Validation                                                      |
| `remaining` | `number` | | Available slots for picks and restorations |
| `required` | `boolean` | `false` | Resolved requirement for the native picker |
| `disabled`                                 | `boolean`                               |         | Disable all actions                                             |
| `classNames`                               | `{ list, item, fields, picker, empty }` |         | Classes for each part                                           |
| `aria-label`                               | `string`                                |         | Picker name, defaults to the field label or translated action   |

## Accessibility

- Each file's buttons are named with the file ("Remove Lease agreement.pdf", "Restore …").
- Marking a file for removal shows "Will be removed" as text (not only a strike-through), announces it, and moves focus to the Restore button.
- When the owner removes the requested file, focus returns to the "Add files" picker, even if the picker was disabled because `remaining` was zero.

| Key                                          | Action                                                 |
| -------------------------------------------- | ------------------------------------------------------ |
| <kbd>Enter</kbd> / <kbd>Space</kbd>          | Add files, remove, restore                             |
| <kbd>Alt</kbd>+<kbd>Shift</kbd>+<kbd>T</kbd> | Toggle Thaana in the text fields (when `thaana` is on) |

## RTL and Dhivehi

The name and description fields sit side by side in wide containers and stack in narrow ones (container query). With `thaana`, they type Thaana and switch to `dir="rtl"`.
