---
title: Form component responsibilities
sidebar_position: 17
---

Onu owns how a control looks, responds to input and communicates changes to the user. The application or [React Forms](https://github.com/Javaabu/react-forms) owns what a change means for a record. For integrated Laravel forms, import fields from `@javaabu/forms` and configure the Onu adapter once with `<FormsProvider ui={onu}>`, where `onu` comes from `@javaabu/forms/onu`.

The [architecture decision](./design-system-boundary) explains why a component can keep UI state while the form owns the data.

## Integrated example

```tsx
import { Form, FormsProvider, RepeatingGroup, Submit, Text } from "@javaabu/forms"
import { AdditionalFilesUpload, onu } from "@javaabu/forms/onu"

export function ApplicationForm() {
  return (
    <FormsProvider ui={onu}>
      <Form method="POST" action="/applications" files>
        <RepeatingGroup name="members" label="Members" min={1} max={5} reorderable>
          <Text name="name" label="Full name" required />
        </RepeatingGroup>
        <AdditionalFilesUpload name="documents" label="Supporting documents" maxFiles={3} />
        <Submit>Save</Submit>
      </Form>
    </FormsProvider>
  )
}
```

React Forms gives the first name field the path `members[0][name]`. When a row moves, its edited values follow it. The attachment field supplies the nested file inputs. Onu focuses the newly added row, announces changes and displays the attachments.

## Choosing the owner

| Component family | Onu handles | React Forms or the application handles |
| --- | --- | --- |
| `Form`, `FormField`, `Fieldset`, `FormGroup` | Native form markup, layout, disabled appearance, labels and ARIA relationships | Model binding, old input, field registration, submission and reset |
| `TextInput`, `Textarea`, `OtpInput`, `PasswordInput` | Keyboard hints, Thaana, paste handling, visibility and completion events | URL policy, verification and whether to submit after completion |
| Slug, phone, number and date controls | Local editing drafts, input masks, calendar navigation and formatting | Source field selection, persisted values, time zones and server validation |
| Checkboxes, tags and choice controls | Current selection, chips, menus and keyboard interaction | Relationship binding, syncing and authorisation |
| `AsyncSelect`, autocomplete and quick creation | Query drafts, cancellation, paging affordances, loading and error display | Option loaders, creation callbacks, endpoints, credentials and response mapping |
| `ValidationSummary`, `FieldErrors` | Display supplied messages and reveal a selected field for focus | Decode failures, resolve error bags, remap errors after moves and decide when to focus |
| [SubmitButton](../form-scaffolding/submit-button) | Render a submit button, show progress and ignore clicks while processing | Track processing state and guard against duplicate submissions |
| `SaveBar`, `AutosaveIndicator`, `UnsavedChangesDialog` | Spinner, action visibility, status and confirmation dialogs | Determine dirty state, save or discard changes, choose autosave timing and guard navigation |
| `Wizard`, `InlineEdit` | Step and draft navigation, keyboard actions and pending feedback | Provide validation and completion callbacks, save data and decide which transitions are allowed |
| [RepeatingGroup](../form-scaffolding/repeating-group) | Render keyed rows, collapse panels, report actions, restore focus and announce changes | Own the array, limits, stable keys, copying policy, nested names and reset |
| [AdditionalFilesUpload](../files-and-media/additional-files-upload) | Render attachments, report picks and edits, show removed items and move focus | Own pending additions and removals, allocate keys, resolve capacity and generate submission fields |
| [FileInput](../files-and-media/file-input), `ImageInput`, `UploadProgress` | Picker, drop target, previews, immediate feedback on file constraints and progress from a supplied uploader | Decide upload endpoints, headers, credentials, retries at the transport level, server error messages and file identifiers |

## Applying the decision

- A native control can have a `name`, a controlled value or an initial value. It can mirror its current selection in native or hidden inputs. It should never look up a model, invent record identifiers or infer a server response schema.
- A collection view receives stable keys and the current items. It reports intent through callbacks. After an action, use the updated props for focus and announcements. For example, a rejected add request should leave the list and its announcement unchanged.
- For a network-backed interaction, accept a callback. Onu can cancel a stale search or display a progress bar. The caller constructs the request and maps its response. For a queue managed outside the control, pass the visual items to `UploadProgress` directly.
- Test the boundary by holding props constant after a click, then rendering a changed value. Test field paths, errors, reset and submission with the consuming form.

## Migrating existing forms

1. For managed repeating rows, import `RepeatingGroup` from `@javaabu/forms`. Direct Onu users pass `items`, action handlers and resolved capabilities. Supply `getKey` when rows lack a stable `id`.
2. For attachment editing with native nested fields, import `AdditionalFilesUpload` from `@javaabu/forms/onu`. Direct Onu users supply `value` and action callbacks.
3. Replace `FileInput url` and `uploadOptions` with an `upload` callback. The XHR helper moved to `@javaabu/forms`. For object responses, pass `getValue` or return the file id from the callback.
4. Replace `OtpInput autoSubmit` with a caller-owned [completion handler](../text-inputs/otp-input). Remove `TextInput urlProtocol`. Use the React Forms `Url` field or apply a [URL policy](../text-inputs/text-input#email-and-url) in your application.
