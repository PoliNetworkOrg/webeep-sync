---
title: 0005 Rust or TypeScript core on mobile
status: open
date: 2026-12-22
summary: Two prototypes decide whether mobile uses the Rust core through native bindings or a TypeScript client.
---

# 0005 Rust or TypeScript core on mobile

## Question

Should the mobile app use `webeep-core` through UniFFI bindings, or its own TypeScript client?

## What we know

- **Avoiding duplicate code is not enough of a reason.** The shared logic is small: about 2,500 lines in
  `webeep-sync-rs`.
- **File manager integration is a reason.** The iOS extension is a separate process with a 20 MB limit, where a JavaScript
  engine is unlikely to fit. Android can start its provider without React Native. A TypeScript core would need parts
  rewritten in Swift and Kotlin.
- **File manager integration is a nice-to-have**, so it cannot justify a fragile foundation.

## Options

| | Rust through UniFFI | TypeScript client |
| --- | --- | --- |
| Sync rules | Written once | Written twice, checked with the same test cases |
| File manager integration | Uses the same core | Needs more Swift and Kotlin |
| Building the app | Rust for iOS and Android in CI | Standard Expo |
| Who can work on it | Needs some Rust, Swift and Kotlin | Any React developer |

## How it will be decided

| iOS File Provider | Expo module | Decision |
| --- | --- | --- |
| Pass | Pass | Rust |
| Fail | Any | TypeScript, unless Android integration alone is judged worth it |
| Pass | Fail | TypeScript |

Until then, mobile screens use the [core interface](../architecture/core-interface.md) and its mock, so they do not depend
on the answer.
