---
title: 0008 Automatic updates and distribution
status: proposed
date: 2026-12-22
summary: Built-in updates on Windows and macOS, package managers on Linux, the stores on mobile, and a path for v1 users.
---

# 0008 Automatic updates and distribution

Automatic, effortless updates are a requirement. This is how to provide them.

## Proposal

| Platform | Install from | Updates through |
| --- | --- | --- |
| macOS | Website, later Homebrew | Tauri updater; signed and notarized by PoliNetwork |
| Windows | Website, WinGet, later Microsoft Store | Tauri updater |
| Linux | Our own APT and RPM repositories, AUR | The package manager; no updater in the app |
| iOS | App Store | App Store |
| Android | Google Play | Google Play |

- Updates work before the first public build.
- The key that signs updates is kept in protected CI secrets, with an offline backup held by two people. Losing it
  strands every user.
- v1 users move over without reinstalling, where the platform allows.

## To check

- The move from v1 has only been verified by reading code: see
  [updates and migration](../research/updates-and-migration.md).
- Windows builds may start unsigned: see [signing](../research/signing.md).
