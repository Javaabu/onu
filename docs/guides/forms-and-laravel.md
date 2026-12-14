---
title: Displaying form errors
sidebar_position: 12
---

When Inertia’s Form owns the request, pass its render-prop state to Onu’s FormScope. Pass field messages as a map. Each key is a field name and each value is a string or an array of strings.

```tsx
<InertiaForm action="/contacts" method="post">
  {({ errors, processing }) => (
    <FormScope errors={errors} processing={processing}>
      <FormField name="contacts[0][email]" label="Email">
        <TextInput type="email" />
      </FormField>
      <SubmitButton>Save</SubmitButton>
    </FormScope>
  )}
</InertiaForm>
```

For example, `{ "contacts.0.email": ["Enter a valid address."] }` marks the input invalid, describes it with the message, and adds a summary link. The form moves focus to the first invalid field.

For a standalone field use `FormField error`; for a standalone summary use `ValidationSummary errors={errors}`.

For Laravel validation and request handling, see [`@javaabu/forms`](https://github.com/Javaabu/react-forms).
