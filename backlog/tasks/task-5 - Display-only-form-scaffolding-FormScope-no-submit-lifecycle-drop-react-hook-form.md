---
id: TASK-5
title: >-
  Display-only form scaffolding: FormScope, no submit lifecycle, drop
  react-hook-form
status: Done
assignee: []
created_date: '2026-12-09 10:54'
updated_date: '2026-12-09 11:04'
labels: []
dependencies: []
ordinal: 5000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Onu's Form collects values, runs onSubmit(values)/onSuccess/onError/status and integrates react-hook-form. Submitting belongs to Inertia's <Form> (driven by @javaabu/forms). Onu must work inside a <form> it does not render.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 FormScope (no <form> element) supplies errors, processing, labelLayout, disabled to FormField, FieldErrors, SubmitButton, SaveBar, summary and focus-on-first-invalid
- [x] #2 Form is a display-only <form>: native onSubmit event passes through; no value collection, onSuccess/onError/status/data-status, setErrors or internal error state
- [x] #3 useOnuForm() is read-only: { processing, errors, formRef, ... }
- [x] #4 react-hook-form removed: Form form prop, FormProvider, flattenFieldErrors, ConditionalDisplay control/name (keeps value), peer/dev dependency; formDataToObject removed
- [x] #5 Tests, demos, docs (form.md, conditional-display, repeating-group, rules-for-ai, forms guide, REQUIREMENTS/CONTRIBUTING), size budgets and a major changeset updated
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Added FormScope and native Form with shared display context. Removed submit lifecycle and react-hook-form, migrated demo consumers, and documented the breaking change. On Node 24 lint, formatting, typecheck, unit tests, package builds, size budgets, docs coverage and web build passed.
<!-- SECTION:NOTES:END -->
