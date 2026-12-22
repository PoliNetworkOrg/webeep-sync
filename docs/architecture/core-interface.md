---
title: Core interface
status: draft
date: 2026-12-22
summary: First sketch of the TypeScript contract between the UI and the core, with the questions to settle before using it.
---

# Core interface

Every screen depends on this interface and on nothing below it. That lets people build UI against a mock, and keeps the
choice between [Rust and TypeScript on mobile](../decisions/0005-mobile-core.md) reversible.

| Implementation | Used by |
| --- | --- |
| Mock | UI work, tests, screenshots; no PoliMi login needed |
| Tauri commands | Desktop |
| Expo module or TypeScript client | Mobile |

## Sketch

A starting point for discussion, not agreed.

```ts
type ItemId = string; // opaque and stable across renames

interface Item {
  id: ItemId;
  parentId: ItemId | null; // null for a course
  kind: "course" | "folder" | "file";
  name: string;
  size: number | null; // null when unknown, and for folders
  modifiedAt: number | null; // Unix milliseconds
  local: "none" | "partial" | "complete";
  kept: "no" | "self" | "inherited";
  transfer: Transfer | null;
}

type Transfer =
  | { state: "queued" }
  | { state: "running"; received: number; total: number | null }
  | { state: "failed"; error: CoreError };

type CoreError = {
  code: "signed-out" | "offline" | "webeep-unavailable" | "not-found" | "storage-full" | "unknown";
  message: string; // for logs; the UI translates the code
};

interface WebeepCore {
  courses(): Promise<Item[]>;
  children(id: ItemId): Promise<Item[]>;
  search(text: string): Promise<Item[]>;
  refresh(id?: ItemId): Promise<void>;

  download(id: ItemId): Promise<void>; // resolves when queued
  cancel(id: ItemId): Promise<void>;
  removeLocal(id: ItemId): Promise<void>;
  setKept(id: ItemId, kept: boolean): Promise<void>;
  localPath(id: ItemId): Promise<string | null>;

  subscribe(listener: (change: { ids: ItemId[] }) => void): () => void;
}
```

`local` and `kept` are separate on purpose: see [item states](../product/item-states.md#two-facts-one-label).

## To settle

1. Do reads return cached data at once and then notify, or wait for WeBeep? Proposed: cached at once, `refresh` for the
   network.
2. Where do sign-in and settings go: here or in a second, platform-specific interface?
3. How often can progress events fire without slowing React Native?
4. Are the types written by hand or generated from Rust?
5. How do conflicts appear? See [sync rules](sync-rules.md#conflicts).
