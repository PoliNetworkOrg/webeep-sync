---
title: Architecture overview
status: draft
date: 2026-12-22
summary: The parts of the system, what each one is responsible for, and what depends on decisions still open.
---

# Architecture overview

One core talks to WeBeep. Two apps show it through the same interface. File manager integrations can be added later
without changing how the apps behave.

This is the plan if the [prototypes](../roadmap.md#prototypes) pass. Most of it is not built yet.

```
 Desktop UI (React)          Mobile UI (React Native)
        \                         /
         packages/ui-shared: core interface, hooks, item states
        /                         \
 Tauri commands              Expo module            macOS, iOS, Android
        |                         |                 file manager extensions
        |                    webeep-ffi (UniFFI) ----------+
        +----------- webeep-core (Rust) ----------+
                          |
                        WeBeep
```

## Parts

| Path | Responsible for | Must not |
| --- | --- | --- |
| `crates/webeep-core` | Token handling, WeBeep client, course tree, file names, index, change detection, downloads, sync rules | Show UI, open web views, assume an async runtime |
| `crates/webeep-ffi` | Exposing the core to Swift and Kotlin | Contain logic |
| `packages/ui-shared` | The [core interface](core-interface.md), React hooks, item states, sorting, formatting, strings, design tokens | Import React DOM, React Native or Tauri |
| `apps/desktop` | Tauri shell and React UI, tray, updates; Windows integration in Rust | Talk to WeBeep directly |
| `apps/mobile` | Expo app, Expo module, background refresh, notifications | Talk to WeBeep directly |
| `native/apple` | File Provider extension for macOS and iOS | Keep its own copy of the rules |
| `native/android` | DocumentsProvider | Keep its own copy of the rules |
| `fixtures` | Synthetic WeBeep responses and a mock server | Contain real content |

## Where code runs

This constrains the core more than anything else:

| Process | Notes |
| --- | --- |
| Desktop app | Rust and web view; stays in the tray |
| Mobile app | React Native; the system can stop it at any time |
| Android provider | May start without React Native loaded |
| iOS and macOS extensions | A separate process. On iOS it has a 20 MB memory limit, so downloads must stream to disk |

Two processes can therefore use the same index at once: the app and its extension. The index and downloaded files live
in storage they share, and writes must be safe across processes.

## What is still open

- Whether mobile uses the Rust core at all: [decision 0005](../decisions/0005-mobile-core.md). If not, the mobile side of
  the diagram becomes a TypeScript client behind the same interface, and `webeep-ffi` is only needed for macOS.
- How virtual folders treat edited files: [decision 0012](../decisions/0012-edits-in-virtual-folders.md).
- The async approach in the core. A library that needs its own runtime or blocks on login is hard to expose through
  UniFFI.
