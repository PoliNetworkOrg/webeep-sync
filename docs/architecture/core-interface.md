---
title: Core interface
status: draft
date: 2026-12-23
summary: The draft TypeScript contract between the UI and the core, where to find it, and the questions still to settle.
---

# Core interface

Every screen depends on this interface and on nothing below it. That lets people build UI against a mock, and keeps the
choice between [Rust and TypeScript on mobile](../decisions/0005-mobile-core.md) reversible.

| Implementation | Used by |
| --- | --- |
| Mock | UI work, tests, screenshots; no PoliMi login needed |
| Tauri commands | Desktop |
| Expo module or TypeScript client | Mobile |

## Draft

The types are in [core.ts](../../packages/ui-shared/src/core.ts). They are a starting point for discussion, not agreed.
The mock is next to them: see its [README](../../packages/ui-shared/README.md).

`local` and `kept` are separate on purpose: see [item states](../product/item-states.md#two-facts-one-label).

## To settle

1. Do reads return cached data at once and then notify, or wait for WeBeep? Proposed: cached at once, `refresh` for the
   network.
2. Where do sign-in and settings go: here or in a second, platform-specific interface?
3. How often can progress events fire without slowing React Native?
4. Are the types written by hand or generated from Rust?
5. How do conflicts appear? See [sync rules](sync-rules.md#conflicts). `Item` cannot yet say that a file is in conflict, new
   or updated, or removed from WeBeep, and there is no method to rename a course folder.
