---
"@javaabu/onu": patch
---

Accept Inertia's `Link` as `OnuProvider linkComponent` without a cast. Links now receive event handlers typed for any `Element` and no resource events (`onLoad`, `onError`, `onProgress`, `onCancel`, `onAbort`); the new `LinkProps` type describes what a link component receives.
