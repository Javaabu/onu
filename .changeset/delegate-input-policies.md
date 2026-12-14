---
"@javaabu/onu": major
---

Move record editing, transport and submission policy to the caller. See the form component responsibilities guide for migration examples.

- Use `OtpInput onComplete` in place of `autoSubmit`. URL inputs preserve the entered value on blur. Remove `urlProtocol` and apply any required normalisation in the form.
- Pass `upload` to `FileInput` and `useUploadQueue` in place of `url` and `uploadOptions`. Import `createXhrUploader`, `xhrUpload`, `XhrUploadOptions` and `UploadError` from `@javaabu/forms`. For object responses, provide `getValue` to extract the id.
- `AdditionalFilesUpload` now receives `value`, `remaining` and action callbacks. Use the integrated `@javaabu/forms/onu` component for collection state, limits and nested submission names.
