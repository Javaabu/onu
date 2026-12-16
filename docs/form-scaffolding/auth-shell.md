# AuthShell

Wrap a sign-in, registration or account recovery form in a centred card. Supply the form as children and related links in the footer.

For ready-made sign-in, registration and password recovery forms, see [Laravel auth forms in React Forms](https://github.com/Javaabu/react-forms/blob/main/docs/advanced-usage/auth-forms.md). Import them from `@javaabu/forms/onu`.

## Props

| Prop | Type | Purpose |
| --- | --- | --- |
| title | ReactNode | Required heading that names the region |
| logo | ReactNode | Optional brand above the heading |
| description | ReactNode | Supporting text |
| children | ReactNode | Form or other page content |
| footer | ReactNode | Links or actions below the content |
| headingLevel | CardProps["headingLevel"] | Heading level, defaults to 2 |
| className | string | Root class |
| classNames | CardProps["classNames"] | Classes for header, media, title, description, actions, content and footer |

## Accessibility

The section uses its visible heading as its accessible name. Choose a heading level appropriate to the page and supply accessible labels for the form controls.
