---
title: Roadmap
status: draft
date: 2026-12-23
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

## What unlocks what

An arrow means the first issue has to be finished before the second can start. The thick path leads to the
[mobile core](decisions/0005-mobile-core.md) decision, which shapes most of what comes after.

```mermaid
flowchart LR
  i6["#6 Minimal core"] --> i16["#16 Windows Cloud Files"]
  i6 ==> i10["#10 Swift and Kotlin bindings"]
  i10 --> i17["#17 macOS File Provider"]
  i10 ==> phones
  i5["#5 Mock server"] ---> phones
  subgraph phones["Phone prototypes"]
    i11["#11 iOS File Provider"]
    i12["#12 Expo module"]
    i13["#13 Android DocumentsProvider"]
  end
  i11 ==> i19["#19 Decide: Rust or TypeScript on mobile"]
  i12 ==> i19
```

```mermaid
flowchart LR
  i14["#14 Files screen on desktop"] --> i20["#20 Decide: UI sharing"]
  i15["#15 Files screen on mobile"] --> i20
  i3["#3 Notes and decisions"] --> i9["#9 Code owners"]
```

Nothing waits for #4 (license), #7 (core interface), #8 (API facts) or #18 (move from v1), and they wait for nothing.

The relations on the GitHub issues are the source. When they change, update this map. Who is working on what is on the
[board](https://github.com/orgs/PoliNetworkOrg/projects/12).
