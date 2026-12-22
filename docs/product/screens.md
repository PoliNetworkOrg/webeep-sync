---
title: Screens
status: draft
date: 2026-12-22
summary: The screens both apps have, and how each one should behave on desktop and on mobile.
---

# Screens

Both apps have the same screens and words. Layout and interactions follow each platform.

| Screen | Desktop | Mobile |
| --- | --- | --- |
| **Files** | Sidebar with courses, tree and list side by side; multi-select, right-click, keyboard, drag out | One folder per screen; swipe or long-press for actions; share sheet |
| **Keep synced** | Checkbox or context menu | Toggle on the item or in a bottom sheet |
| **Open a file** | In the default app, or show it in its folder | Preview in the app, then open in another app |
| **Sync status** | Tray icon and a status bar | Badge on the item, summary in settings |
| **Settings** | Folder location, automatic sync, start at login | Storage limit, Wi-Fi only, notifications |
| **Sign in** | PoliMi login in a web view | PoliMi login in a web view |

## Both apps need

- Search across all courses, including files that are not downloaded.
- Clear states for: signed out, offline, WeBeep unreachable, empty course, storage full.
- Italian and English, light and dark themes, screen reader and keyboard support.

Why the screens are written twice: [decision 0006](../decisions/0006-ui-sharing.md).
