---
title: 0004 Mobile on React Native with Expo
status: proposed
date: 2026-12-22
summary: Build one mobile app for iOS and Android with React Native and Expo. The kickoff call leaned this way.
---

# 0004 Mobile on React Native with Expo

## Proposal

One codebase in React Native, using Expo with development builds, because the app needs native code that Expo Go cannot
load.

## Why

One app to maintain for both systems, in a language and framework most contributors already know. None of the existing
apps covers Android.

## Alternatives

See [mobile stack](../research/mobile-stack.md) for the comparison with Flutter, Tauri mobile and Kotlin Multiplatform.

## Costs

- File manager integration needs Swift and Kotlin whatever the UI framework.
- `beep-ios` is a finished native app. Its users should not lose features they rely on: use it as the reference.
