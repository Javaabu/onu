---
title: Architecture decision — design system and form state
sidebar_position: 16
---

# Design-only does not mean stateless

Accepted on 14 December 2026. Applies to Onu, the Onu adapter in `@javaabu/forms`, and new form components.

## Context

An editable list used to have two owners. Onu could mutate a plain array and generate field names, while a form library could supply its own collection and callbacks. Editing a row by replacing its object could change the React key, remount the input and lose focus. Moving a row also changes the Laravel error key. The UI alone cannot tell which errors, IDs or values should move.

## Decision

Onu renders supplied data and reports user intent. It owns the state needed to operate a control, including focus, keyboard navigation, open panels, active calendar pages, temporary search text, previews, progress feedback and accessible announcements. Keep native controls usable on their own. A local input value, a native name and a change handler are ordinary React control APIs.

React Forms owns field scopes, old input, binding, submitted values, validation paths, reset, collection mutations and form transport. An application can supply that behaviour itself. Onu must remain usable without importing React Forms, Inertia or Laravel.

Use one test when reviewing a feature. **If the UI kit changed tomorrow, which behaviour would still have to work?** Put that behaviour in the form library or application. Keep visual decisions and interaction mechanics in the view.

| Interaction | Onu | React Forms or application |
| --- | --- | --- |
| Add a member | Show an enabled button, request Add, focus the new field after the owner supplies it | Enforce limits, create a row and give it a durable key |
| Duplicate | Render the action and announce the resulting change | Copy current field values, discard record IDs and assign a fresh key |
| Reorder | Provide keyboard controls and retain disclosure state | Reindex submission paths and errors while preserving edits |
| Collapse | Keep controls mounted, reveal on a focus request | Keep hidden values in the submission and identify the first invalid control |
| Choose a file | Show a preview, progress and cancellation controls | Choose the endpoint, headers, response format and attachment payload |
| Enter an OTP or URL | Report completion or blur and preserve typing behaviour | Decide whether to submit or rewrite a value |

## Consequences

- One collection owner prevents divergent copies. Onu receives stable keys, resolved capabilities and callbacks. A callback expresses a request. The resulting props reflect what happened.
- The React Forms adapter translates the shared slot to Onu props. It does not decide limits, construct Laravel keys or look up errors. HTML and shadcn use the same core.
- Indexes describe current positions. Keys describe identity. For example, after moving the second person to the top, their key stays fixed while their name becomes `members[0][name]` and their error path becomes `members.0.name`.
- Standalone consumers supply more callbacks. Use the [integrated form examples](./form-component-boundaries) for migration guidance and the [RepeatingGroup reference](../form-scaffolding/repeating-group) for the standalone API.
- Verify UI interactions in Onu and test edited values, reset, scoped errors and native submission through the adapter conformance suite in React Forms.
