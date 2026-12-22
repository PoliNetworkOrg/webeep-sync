---
title: 0007 A real folder first, virtual filesystems later
status: proposed
date: 2026-12-22
summary: Version 1 has an in-app browser and a real synced folder on desktop. Virtual filesystems follow where they work well.
---

# 0007 A real folder first, virtual filesystems later

## Proposal

- Version 1 has a file browser in both apps, and a normal synced folder on desktop.
- Virtual filesystems are added per platform when a prototype shows a good experience. No Linux version is planned.
- They are another view of the same [item states](../product/item-states.md), so adding one changes no rules.

## Why

- A real folder works on every desktop system and with every program, and students can edit files in it.
- Virtual filesystems are a nice-to-have, need separate native code per platform, and are untested in this project.

See [virtual filesystems](../research/virtual-filesystems.md) for what each platform allows.
