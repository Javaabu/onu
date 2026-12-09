# AuthShell

Wrap a sign-in, registration or account recovery form in a centred card. Supply the form as children and related links in the footer.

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
