---
title: Mobile stack
status: current
date: 2026-12-22
evidence: desk
summary: React Native with Expo compared with Flutter, Tauri mobile and Kotlin Multiplatform, and how it would call Rust.
---

# Mobile stack

| Option | Can use the Rust core | Shared with desktop | Main risk |
| --- | --- | --- | --- |
| **React Native with Expo** | Yes, through native code | Hooks, types, strings, tokens | Building Rust for iOS and Android |
| Flutter | Yes, `flutter_rust_bridge` is mature | Nothing | Dart, which none of the existing apps uses |
| Tauri 2 mobile | Yes, directly | The whole UI | Web view feel on phones; still needs Swift and Kotlin |
| Kotlin Multiplatform | No | Nothing | A second core |

## Calling Rust from React Native

Two ways, both based on UniFFI:

1. **A small Expo module over UniFFI's standard Swift and Kotlin bindings.** More code to write by hand, but every tool in it
   is mature. File manager extensions need these bindings anyway. **Preferred.**
2. **[uniffi-bindgen-react-native](https://github.com/jhugman/uniffi-bindgen-react-native)**, which generates the JavaScript
   side too. Its docs advised against production use at version 0.31.0-8 (November 2026), it has no official Expo plugin, and
   there is an open report of crashes at teardown (issue 548).

## What the Expo module has to prove

Release builds on both systems that download real files with progress, cancel, and survive a reload. Async calls, progress
events and errors have to cross from Rust to JavaScript.

## Other points

- Large downloads in the background need the system's own services: background `URLSession` on iOS, `WorkManager` on Android.
  `beep-ios` uses the first. This may not fit downloads made by the Rust core, so the prototype should look at it.
- Expo Go cannot load native modules, so everyone needs a development build.
