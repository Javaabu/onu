---
title: Displaying form errors
sidebar_position: 12
---

Pass field messages to `Form` as a map. Each key is a field name and each value is a string or an array of strings.

```tsx
<Form errors={errors} processing={processing} onSubmit={save}>
  <FormField name="contacts[0][email]" label="Email">
    <TextInput type="email" />
  </FormField>
  <SubmitButton>Save</SubmitButton>
</Form>
```

For example, `{ "contacts.0.email": ["Enter a valid address."] }` marks the input invalid, describes it with the message, and adds a summary link. The form moves focus to the first invalid field.

Apps can also call `useOnuForm().setErrors(map)` inside a form, or pass a react-hook-form instance. For a standalone field use `FormField error`; for a standalone summary use `ValidationSummary errors={errors}`.

Use `@javaabu/forms` for Laravel 422 validation responses, axios, fetch and Inertia integration. If you handle requests yourself, catch the failure in your application and pass the field map to Onu. A rejected submit ends processing and reaches `onError(error)` unchanged.
