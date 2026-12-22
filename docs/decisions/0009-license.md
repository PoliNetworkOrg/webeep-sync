---
title: 0009 License and reuse of existing code
status: proposed
date: 2026-12-22
summary: GPL-3.0 with an App Store exception, agreed by every author whose code is reused. No code is copied until this is accepted.
---

# 0009 License and reuse of existing code

## Proposal

- License the project under GPL-3.0, like most PoliNetwork repositories.
- Add a written exception that allows distribution through app stores.
- Before copying code from an existing app, get its authors' written agreement to both.

## Why

- `webeep-sync-v2` and `webeep-sync-rs` are GPL-3.0-only, and v1 is GPL-3.0. Reusing them rules out a more permissive
  license without their authors' consent. MIT code from Beepbar and `beep-ios` can be included in a GPL project if its
  notice is kept.
- App store terms have been considered incompatible with the GPL in the past. The authors can solve this by granting an
  exception, which is easy now and hard with many contributors.

## To check

- The app store question has **not been researched** beyond general knowledge, and this is not legal advice.
- v1 had 12 contributors, so reusing its code needs more agreements than reusing v2's.

## Until this is accepted

Read the existing apps, but do not copy from them.
