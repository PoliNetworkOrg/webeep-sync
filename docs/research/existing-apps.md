---
title: Existing WeBeep apps
status: current
date: 2026-12-23
evidence: source
summary: The nine earlier apps compared, and what each one has that is worth learning from.
---

# Existing WeBeep apps

The modern apps agree on how to sign in and disagree on almost everything else. The differences that matter are how safely
each one writes files, and how much it does beyond files.

This was a quick read of the code on 21 December 2026, with a few points checked again on 23 December. Nothing was built or
run, and the apps keep changing.

## Overview

| App | Built with | Platforms | License |
| --- | --- | --- | --- |
| [polibeepsync](https://github.com/Jacotsu/polibeepsync) | Python, Qt | Windows, macOS, Linux; for BeeP, no longer works | GPL-3.0+ |
| [webeep-sync](https://github.com/toto04/webeep-sync) (v1) | Electron, React | Windows, macOS, Linux | GPL-3.0 |
| [webeep-sync-recordings](https://github.com/aleo113/webeep-sync-recordings) | v1 plus Python | Mainly Linux | GPL-3.0 |
| [webeep-sync-rs](https://github.com/Oblaxx/webeep-sync-rs) | Rust, Slint | Windows, macOS, Linux | GPL-3.0-only |
| [webeep-sync-v2](https://github.com/KeyElleLF/webeep-sync-v2) | Tauri 2, Rust, Svelte | Windows, macOS, Linux | GPL-3.0-only |
| [Beepbar](https://github.com/T-vaccari/Beepbar) | Swift; Windows port on a branch | macOS | MIT |
| [beep-ios](https://github.com/mattiacolombomc/beep-ios) | Swift, SwiftUI | iOS, iPadOS, macOS | MIT |
| [PoliDesk](https://github.com/tommaso-dognini/polidesk) | Electron, Rust, Python | Windows, macOS, Linux | GPL-3.0+ |
| [myPoliFile](https://github.com/matteovisotto/myPoliFile) | Swift, UIKit | iOS | MIT |

**None of them covers Android.**

## Features

| | v1 | rs | v2 | Beepbar | PoliDesk | beep-ios | myPoliFile |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Signs in with the mobile token | Yes | Yes | Yes | Yes | No | Yes | Variant |
| Keeps local edits | No | No | Yes | Yes | ? | – | – |
| Tells you when files are removed | No | No | Yes | Yes | ? | Yes | – |
| Pages and assignments | No | No | Yes | ? | ? | ? | ? |
| Background sync | Tray | Tray | No | Menu bar | Daemon | System refresh | No |
| Announcements | Yes | Yes | Yes | ? | Yes | Yes | Yes |
| Deadlines | No | No | Yes | No | Yes | No | No |
| Recordings | No | No | Links | Yes | Yes | No | No |
| Updates itself | Not on Linux | No | Yes | Yes | Notice only | TestFlight | App Store |

`?` means not checked, `–` means it does not apply. The recordings fork matches v1, plus recordings, transcription and
token renewal.

## What to learn from each

- **v1:** the token sign-in the others adopted, course renames, tray and automatic sync, the signed release pipeline, and an
  installed base to bring along.
- **polibeepsync:** a warning. It scraped pages, so most of its history is fixing breakage. It also identified files by
  title.
- **webeep-sync-recordings:** silent token renewal, and URL parsers for recordings with tests.
- **webeep-sync-rs:** an exact port of v1's folder layout, compared with the original on 1,710 inputs. The best
  specification of what v1 does.
- **webeep-sync-v2:** the sync planner as a pure function, atomic writes, checked sign-in, pages, assignments and deadlines,
  redacted diagnostics. It also groups courses by semester, using a study plan the student imports, and lists the links
  teachers post.
- **Beepbar:** a [written sync contract](https://github.com/T-vaccari/Beepbar/blob/main/docs/sync-behavior.en.md), scenario
  tests, moved-file detection, and performance budgets.
- **beep-ios:** the reference for mobile features: background downloads, storage screen, widget, search, token renewal. It
  looks up each course's semester in PoliMi's public course catalogue, and
  [keeps files removed from WeBeep](https://github.com/mattiacolombomc/beep-ios/blob/main/docs/removed-files.md) in a group
  of their own.
- **myPoliFile:** a pure "open or download" model, close to what the mobile app should do by default.
- **PoliDesk:** recording discovery already in Rust, useful if the add-on is built.

## Conclusions used elsewhere

- The sync engine is the most valuable part, and exists in three forms. See [sync rules](../architecture/sync-rules.md).
- The shared logic is small: about 2,500 lines in `webeep-sync-rs`; v1's client is 469 lines.
- Most scope growth came from recordings and AI features. See [scope](../product/scope.md#out-of-scope).
