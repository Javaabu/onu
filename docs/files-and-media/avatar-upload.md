---
title: AvatarUpload
sidebar_position: 8
---

A circular avatar picker: shows the photo (or initials), opens a crop step after picking (using [`ImageCropper`](./image-cropper)), and offers Change and Remove. It lives in the optional media entry because it uses `react-easy-crop`.

```bash
pnpm add react-easy-crop signature_pad yet-another-react-lightbox media-chrome
```

`@javaabu/onu/media` imports all of these statically, so install them even if you only use `AvatarUpload`.

```tsx
import { AvatarUpload } from "@javaabu/onu/media"

<AvatarUpload label="Profile photo" name="avatar" personName="Aishath Shifa" defaultValue={user.avatarUrl} maxSize={5 * 1024 * 1024} />
```

The cropped image is a square JPEG, 512px by default (`cropOptions`), with transparent areas filled white; pass `cropOptions={{ type: "image/png" }}` to keep transparency. The file is named after the picked one with the output type's extension (`me.png` → `me.jpg`). It is returned as a `File` through `onValueChange` and kept on the hidden file input for plain form submits. If cropping fails (for example a cross-origin image), the original file is used.

## Props

Pass [field props](../form-scaffolding/form-field) such as `label`, `help`, `error` and `labelLayout` directly.

| Prop           | Type                                 | Default     | Description                             |
| -------------- | ------------------------------------ | ----------- | --------------------------------------- |
| `personName`   | `string`                             | (required)  | Used for the initials and the alt text  |
| `value`        | `File \| string \| null`             |             | Controlled value                        |
| `defaultValue` | `File \| string \| null`             |             | Initial value                           |
| `onValueChange`     | `(file: File \| null) => void`       |             | New (cropped) file, or `null`           |
| `onReject`     | `(rejections) => void`               |             | A picked file failed validation         |
| `accept`       | `string`                             | `"image/*"` | Accepted types                          |
| `maxSize`      | `number`                             |             | Largest size in bytes (before cropping) |
| `crop`         | `boolean`                            | `true`      | Show the crop step                      |
| `cropOptions`  | `CropImageOptions`                   | 512px JPEG  | `{ type, quality, maxSize }`            |
| `removable`    | `boolean`                            | `true`      | Show the Remove button                  |
| `size`         | `"sm" \| "default" \| "lg" \| "xl"`  | `"default"` | Avatar size (`avatarUploadVariants`)    |
| `classNames`   | `{ avatar, actions, dialog, error }` |             | Classes for each part                   |

## Accessibility

- The avatar image is named "Photo of {name}"; without a photo the initials are exposed as "{name} (no photo)".
- The crop dialog traps focus; Cancel or Escape closes it and focus returns to the Change/Upload button.
- See [`ImageCropper`](./image-cropper) for the crop keyboard support.

| Key                                 | Action                  |
| ----------------------------------- | ----------------------- |
| <kbd>Enter</kbd> / <kbd>Space</kbd> | Upload/change or remove |
| <kbd>Escape</kbd>                   | Cancel the crop dialog  |

## Direction and locale

Initials work with Thaana names ("އަޙްމަދު ނާޒިމް" → "އަނާ"). The layout mirrors in RTL.
