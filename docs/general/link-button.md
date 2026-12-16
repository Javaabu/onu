---
title: LinkButton
sidebar_position: 2
---

A link styled like a [`Button`](./button). For ordinary navigation, it uses the `linkComponent` set on `OnuProvider` or a native anchor by default.

Links with `download`, `target="_blank"` or `external` use a native anchor so the browser handles the download or new tab. With `asChild`, the child you supply controls navigation. Disabled links always render without a destination.

```tsx
import { LinkButton, OnuProvider } from "@javaabu/onu"
import { Link } from "@inertiajs/react"

<OnuProvider linkComponent={Link}>
  <LinkButton href="/users/create" startIcon="add">
    New user
  </LinkButton>
  <LinkButton href="/users" variant="outline" startIcon="back">
    All users
  </LinkButton>
  <LinkButton href="/users/export" download>
    Download users
  </LinkButton>
  <LinkButton href="https://efaas.gov.mv" external variant="link">
    eFaas
  </LinkButton>
</OnuProvider>
```

## Props

| Prop        | Type                               | Default   | Description                                                                      |
| ----------- | ---------------------------------- | --------- | -------------------------------------------------------------------------------- |
| `href`      | `string`                           |           | Destination                                                                      |
| `variant`   | Button variants                    | `default` | Style                                                                            |
| `size`      | Button sizes                       | `default` | Size                                                                             |
| `startIcon` | `SemanticIconName \| ReactElement` |           | Icon before the label                                                            |
| `endIcon`   | `SemanticIconName \| ReactElement` |           | Icon after the label                                                             |
| `external`  | `boolean`                          | `false`   | Plain `<a target="_blank" rel="noopener noreferrer">` with an external-link icon |
| `disabled`  | `boolean`                          | `false`   | Dimmed, `aria-disabled`, no `href`                                               |
| `asChild` | `boolean` | `false` | Render your element as the link with the `href`, classes and icons. With `disabled`, only its content is shown. |

Accepts native anchor props. The `ref` points at the anchor.

## Accessibility

- Screen readers announce a link. Use [`Button`](./button) for actions.
- External links add "(opens in a new tab)" for screen readers (translated).
