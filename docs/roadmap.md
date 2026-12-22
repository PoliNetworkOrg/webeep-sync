---
title: Roadmap
status: draft
date: 2026-12-22
summary: The order of work, from foundation and prototypes to the first public release.
---

# Roadmap

Only the first two milestones have detailed issues. The rest depends on what the prototypes show.

| Milestone | Ends when | Detail |
| --- | --- | --- |
| **Foundation** | Anyone can run a mock WeBeep, list a course through the core, and build UI against an agreed interface | Issues |
| **Prototypes** | The [mobile core](decisions/0005-mobile-core.md) decision is accepted, and each prototype has a report | Issues |
| **Alpha** | Both apps browse courses and download files; desktop keeps courses synced in a real folder | Outline |
| **Beta** | Signed builds with updates; v1 users can move over; TestFlight and Play testing | Outline |
| **1.0** | Desktop reaches v1 users as an update; mobile is in both stores | Outline |
| **Later** | Virtual filesystems, recordings, other packaging | Ideas |

## Prototypes

| Prototype | Decides | Blocks 1.0 |
| --- | --- | --- |
| iOS File Provider on the Rust core | [Mobile core](decisions/0005-mobile-core.md) | Yes |
| Expo module over the Rust core | [Mobile core](decisions/0005-mobile-core.md) | Yes |
| Files screen on desktop and mobile | [UI sharing](decisions/0006-ui-sharing.md) | Yes |
| Update path from v1 | [Updates](decisions/0008-updates-and-distribution.md) | Yes |
| Android DocumentsProvider | [Virtual filesystems](decisions/0007-virtual-filesystems.md) | No |
| Windows Cloud Files | [Virtual filesystems](decisions/0007-virtual-filesystems.md) | No |
| macOS File Provider in Tauri | [Virtual filesystems](decisions/0007-virtual-filesystems.md) | No |
