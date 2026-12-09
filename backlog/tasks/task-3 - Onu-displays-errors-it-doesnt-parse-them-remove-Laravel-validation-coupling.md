---
id: TASK-3
title: 'Onu displays errors, it doesn''t parse them: remove Laravel validation coupling'
status: Done
assignee: []
created_date: '2026-12-09 07:31'
updated_date: '2026-12-09 07:41'
labels:
  - forms
  - breaking
dependencies: []
priority: medium
ordinal: 3000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Onu is a design/display library. It should show errors it is given, not know where they come from. Today Onu parses Laravel 422 bodies, axios errors and fetch Responses thrown from Form onSubmit, accepts whole 422 bodies in ValidationSummary, and reads 422 errors in FileInput uploads and the auth forms. @javaabu/forms (../react-forms) already implements all of this in src/core/errors.ts and is the home for Laravel integration (react-forms TASK: 'Own Laravel validation handling for Onu users').

Boundary: Onu takes errors as plain data, Record<fieldName, string | string[]>, from props or context, and displays them (field messages, aria-invalid, summary, focus first invalid for accessibility). It never inspects thrown values, HTTP responses or Laravel/Inertia shapes.

Remove from Onu (packages/onu/src/components/form/validation.ts, form.tsx, validation-summary.tsx, _auth-shell.tsx, files/file-utils.ts and their exports): ValidationPayload, ValidationError, isValidationPayload, getValidationErrors, readValidationErrors; Form catching thrown errors and turning them into field errors (onError's payload arg); ValidationSummary accepting a { message, errors } body; FileInput/xhrUpload parsing Laravel 422 bodies (upload failures show the thrown error's message; the upload function/url contract stays generic); Laravel wording in docs and JSDoc.

Keep (generic display): FormField error prop, FieldErrors, HelpText, Label, RequiredMarker, ValidationSummary with an errors map + labels, Form's errors/processing props, setErrors with a plain map, react-hook-form error display, focus-first-invalid and the onu:reveal event containers listen for, FormErrorsProvider/useFieldErrors by field name (bracket and dot names both match).
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Onu exports none of ValidationPayload, ValidationError, isValidationPayload, getValidationErrors, readValidationErrors; nothing in packages/onu/src inspects thrown errors, Response objects, axios shapes or Laravel 422 bodies
- [x] #2 Form: onSubmit errors are not parsed; a rejected promise ends processing and is passed to onError(error) unchanged; errors come only from the errors prop, setErrors(map) and react-hook-form
- [x] #3 ValidationSummary takes an errors map (plus labels/title/message); auth forms take errors via props; FileInput shows an upload failure's message without parsing Laravel bodies
- [x] #4 The display API used by @javaabu/forms' Onu adapter (FormField error, FieldErrors, HelpText, Label, RequiredMarker, ValidationSummary errors/labels/title/message/className, data-field summary links) is unchanged
- [x] #5 Tests updated/removed accordingly; no test relies on Laravel shapes except as plain error maps
- [x] #6 docs/guides/forms-and-laravel.md becomes a forms guide that shows passing errors to Onu and points to @javaabu/forms for Laravel 422/Inertia/axios handling; form, validation-summary, file-input and auth form pages, rules-for-ai.md, REQUIREMENTS.md (R16.3) and READMEs updated
- [x] #7 Breaking changeset with migration: use @javaabu/forms, or catch the error yourself and pass errors to Form/setErrors
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Removed transport parsing from Form, ValidationSummary and XHR upload errors. Verified the display props used by the react-forms adapter. Migrated docs and sample pages to field maps and added a major changeset.

Verified on Node 24.23.0: lint, format, typecheck, test (2841 Onu passed, one skipped; 16 MCP passed), build, size, docs coverage and web build. Vite reported its large-chunk advisory. Work is uncommitted on local-skeleton.
<!-- SECTION:NOTES:END -->
