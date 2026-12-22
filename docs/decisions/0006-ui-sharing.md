---
title: 0006 Share UI logic, write screens twice
status: proposed
date: 2026-12-22
summary: Desktop and mobile share hooks, states, strings and design tokens, but each has its own components.
---

# 0006 Share UI logic, write screens twice

## Proposal

- `packages/ui-shared` holds the core interface, React hooks, item states, sorting, search, formatting, strings and design
  tokens.
- Each app writes its own components and layouts, with the [same screens and words](../product/screens.md).
- A visual component is shared only once both apps have it and the copies are identical.

## Why

The two apps differ most in layout and interaction: trees, right-click and keyboard on one side; stacked screens, swipes
and sheets on the other. That is the part a shared component would have to compromise on.

The alternatives, including React Native Web inside Tauri, are in [UI sharing](../research/ui-sharing.md).

## How it will be decided

Both apps build the Files screen against the mock. The report says how much code was really the same.
