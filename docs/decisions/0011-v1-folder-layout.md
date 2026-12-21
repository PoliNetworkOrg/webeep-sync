---
title: 0011 Compatibility with v1's folder layout
status: open
date: 2026-12-22
summary: Whether the new app must produce exactly v1's folders and names, or can take over an existing folder once.
---

# 0011 Compatibility with v1's folder layout

## Question

What happens to the folder a v1 user already has?

| Option | For | Against |
| --- | --- | --- |
| **Same layout forever** (`webeep-sync-rs`) | Nothing moves; easy to go back to v1 | Keeps v1's naming limits; pages and assignments have no place |
| **Take over once** (`webeep-sync-v2`) | Free to improve the layout | Existing files must be recognized and never duplicated or lost |

## What we need to know first

How the takeover behaves on a real v1 folder with renamed courses and edited files.

Whichever is chosen, [the guarantees](../architecture/sync-rules.md#guarantees) hold: an update never reorganizes files on
its own.
