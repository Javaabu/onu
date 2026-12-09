---
"@javaabu/onu": major
---

Pass a field-error map to Form, auth forms and ValidationSummary. Use @javaabu/forms for Laravel integration, or catch the request failure in your application and supply the map via errors or setErrors(map). Replace ValidationError, ValidationPayload and the validation response readers. Form calls onError with the original failure alone. UploadError exposes the HTTP status and raw response. Custom upload handlers can throw an Error with a user-facing message.
