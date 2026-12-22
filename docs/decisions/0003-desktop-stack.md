---
title: 0003 Desktop on Tauri, React and Rust
status: proposed
date: 2026-12-22
summary: Build the desktop app with Tauri 2, a React UI and a Rust core. The kickoff call leaned this way.
---

# 0003 Desktop on Tauri, React and Rust

## Proposal

Tauri 2 for the shell, React for the UI, and `webeep-core` in Rust for everything else.

## Why

- **Rust instead of Electron:** lower resource use, the main complaint about v1. Two existing rewrites already have a Rust
  engine to learn from.
- **React:** PoliNetwork's `admin` and `web` use it, and it matches React Native on mobile.
- **Tauri:** small downloads and a built-in signed updater.

## Alternatives

| Option | Why not |
| --- | --- |
| Electron | Heavy for an app that sits in the tray |
| Rust with Slint (`webeep-sync-rs`) | Lightest, but few contributors know Slint, and nothing is shared with mobile |
| Tauri with Svelte (`webeep-sync-v2`) | Works well, but would mean two UI frameworks across the project |
| Swift (Beepbar) | macOS only |

## Costs

- On Linux, Tauri uses WebKitGTK, which needs its own testing.
- `webeep-sync-v2`'s Svelte UI would be rewritten.
