---
title: Scope
status: draft
date: 2026-12-23
summary: Who the apps are for, what version 1 does, and what stays out.
---

# Scope

WeBeep Sync gives PoliMi students their course files without the WeBeep website: always up to date on the computer, one
tap away on the phone.

## Principles

- **PoliMi only.** No support for other universities' Moodles.
- **Every platform.** Windows, macOS, Linux, iOS and Android, each with an app that feels at home there.
- **Never lose a student's work.** Local edits are not overwritten, and files removed from WeBeep are not deleted.
- **Light.** Electron's resource use was a common complaint about v1.
- **No maintenance for the user.** Updates arrive by themselves.
- **Read-only towards WeBeep.** The apps never enrol, post or submit.

## Version 1

| Area | Desktop | Mobile |
| --- | --- | --- |
| Courses | Browse, choose what to sync, rename folders | Browse |
| Files | Selected courses kept in a normal folder | Download what you open; keep a file, folder or course synced |
| In the background | Tray, automatic sync, start at login | Refresh when the system allows it |
| News | Announcements and deadlines | Announcements, deadlines, notifications |
| Moving from v1 | Keeps folder, course choices and renames | Not applicable |

News features come after files work well on both apps.

## Out of scope

| Feature | Why |
| --- | --- |
| Lecture recordings and transcription | Separate add-on after version 1: see [decision 0010](../decisions/0010-recordings.md) |
| AI notes, chat, flashcards | Sends course content to third parties; a different product |
| Timetable, free rooms, Pomodoro, notes | Belong in PoliNetwork's other apps |
| Past exam papers | The known method enrols the user in old courses |
| Scraping WeBeep or the login pages | Breaks when the markup changes; the API covers files |
| Storing the PoliMi password | The apps only ever hold a WeBeep token |

## Open questions

- Must the new app reproduce v1's folder layout exactly? See [decision 0011](../decisions/0011-v1-folder-layout.md).
- Does semester grouping belong in version 1? It makes the course list readable, but WeBeep does not give the data. Two
  earlier apps [get it elsewhere](../research/existing-apps.md#what-to-learn-from-each).
- When a new course appears, does desktop sync it without asking? v1 has a setting for this, on by default.
