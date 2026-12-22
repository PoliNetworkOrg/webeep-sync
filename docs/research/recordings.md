---
title: Recordings and transcription
status: current
date: 2026-12-21
evidence: source
summary: What a recordings add-on would need. The hard parts are a second login and transcription on three systems, not the plugin itself.
---

# Recordings and transcription

This is out of version 1: see [decision 0010](../decisions/0010-recordings.md). It is a moderate project if the core leaves
room for it.

| Piece | Needs | Exists in | Difficulty |
| --- | --- | --- | --- |
| Finding recordings | Links from the course tree | v2, PoliDesk | Low |
| Sign-in | A PoliMi web session with cookies; the WeBeep token is not enough | Beepbar, recordings fork, PoliDesk | Medium; breaks when login changes |
| Download | WebEx and RecMan, large files that can resume | PoliDesk (in Rust), recordings fork | Medium; partly scraping |
| Transcription | A speech model on the device, one build per graphics platform | Fork and PoliDesk, in Python | Medium to high |
| AI summaries | Third-party services | Fork, PoliDesk | Out of scope |

## What the core should allow

1. Reading courses and links, and being told when they change
2. A web view session for PoliMi, with its cookies
3. Adding files to the download queue
4. A place in the UI for an extra section

None of these needs to be built now. Avoid designs that would rule them out.

## Packaging

| Option | For | Against |
| --- | --- | --- |
| **Companion app** in this repository | Separate risk and release pace | A second install and login |
| Optional part of the main app | Simplest for users | Ties the official app to scraping and to PoliMi's policy |
| Plugins loaded at run time | Flexible | Too much machinery for one add-on |

The companion is preferred until PoliMi's position is clear.

## Lessons from the existing apps

- Do not require Python or a separate browser on the user's computer.
- Do not store the PoliMi password.
