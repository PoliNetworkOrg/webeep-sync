---
title: Sharing UI between Tauri and React Native
status: current
date: 2026-12-22
evidence: desk
summary: Running React Native components inside Tauri works but suits a polished desktop app poorly. Sharing hooks and tokens is the better trade.
---

# Sharing UI between Tauri and React Native

| Option | Shared | Cost |
| --- | --- | --- |
| **Separate components, shared package** | Hooks, state, types, strings, tokens | Each layout is written twice |
| **React Native Web inside Tauri** | Most components | Desktop is built from mobile primitives; trees, right-click, keyboard and drag still need desktop code; PoliNetwork's web components can't be used |
| **Expo UI universal components** | Native controls on iOS and Android | [Web support is experimental](https://expo.dev/changelog/sdk-56) |
| **Tauri on mobile too** | Everything | A web view on phones |

The first is proposed in [decision 0006](../decisions/0006-ui-sharing.md).

## What we found

- **React Native Web is maintained.** Expo and the community
  [took over active development](https://github.com/react/react-native-web/discussions/2872) in October 2026. It aims to follow
  React Native closely, not to become a desktop toolkit.
- **Tauri with Expo has been done**, in templates such as
  [expo-tauri-uniwind](https://github.com/rudolfbok/expo-tauri-uniwind). No finished product was found.
- **Tailwind classes work on both**, through NativeWind or Uniwind on React Native. `admin` and `web` already use Tailwind,
  so tokens can come from one place.
- **One [published experience](https://matthewwolfe.github.io/blog/code-sharing-react-and-react-native)** (2023) recommends
  sharing request hooks, validation, stores and types, and writing the UI separately.

## Watch out for

- React must resolve to a single copy in each app. `packages/ui-shared` should list it as a peer dependency.
- Expo fixes the React version it supports, which may lag behind the desktop app.
