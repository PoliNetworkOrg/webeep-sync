---
title: Updates and migration from v1
status: current
date: 2026-12-21
evidence: source
summary: How v1 users could move to the new app on each system. Verified by reading code only, never on real computers.
---

# Updates and migration from v1

Moving v1's users looks possible on every system, in a different way on each. This comes from reading the code of v1 and its
updaters. **It has never been tried.**

| System | How | Conditions |
| --- | --- | --- |
| **macOS** | v1's updater installs the new app in place | Same app name, bundle ID `org.polinetwork.webeep-sync` and team; a signed and notarized ZIP |
| **Windows** | A last v1 release installs the new app, checks that it starts, then removes the old one | Move shortcuts, pins and start at login, and leave the last one off if the user turned it off |
| **Linux** | New `.deb` and `.rpm` with the same package name, `webeep-sync` | v1 never checks for updates on Linux, so users do it by hand or through our repository |

## What moves

- **Folder, course choices and renames:** read once from v1's `store.json`.
- **Sign-in:** users sign in again. Reading v1's encrypted token from another app is not worth the effort.
- **Files:** recognized by size and date. See [sync rules](../architecture/sync-rules.md#comparing-three-things) and
  [decision 0011](../decisions/0011-v1-folder-layout.md).

## Traps

- A new bundle ID on macOS breaks the update, the keychain entry and start at login.
- v1 gets updates from the releases of `toto04/webeep-sync` through `update.electronjs.org`. A newer Windows `.exe` in those
  releases could be picked up by mistake, so publish the new app's files elsewhere.
- Losing the update signing key cuts off every user. It has already happened to one of the existing apps.

## To test

Intel and Apple Silicon Macs; Windows with a standard account, with and without WebView2; Debian and Fedora; an update
interrupted halfway.

## Hosting updates

Tauri needs a small manifest and the files. GitHub Releases is enough to start. PoliNetwork's Azure could later add gradual
rollouts, and a remote notice for when WeBeep changes and the app stops working.
