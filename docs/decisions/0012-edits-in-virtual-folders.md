---
title: 0012 Editing files in virtual folders
status: open
date: 2026-12-22
summary: What happens when a student annotates a PDF in a virtual folder, where the system may remove the local copy.
---

# 0012 Editing files in virtual folders

## Question

In a virtual folder, the system can remove a downloaded file to free space and fetch it again later. WeBeep has nowhere to
upload a student's changes. How do we avoid losing annotations?

| Option | For | Against |
| --- | --- | --- |
| **Read-only files** | Simple and safe | Annotating means saving a copy elsewhere |
| **Store edited copies ourselves** | Works like a normal folder | The extension must keep, find and return the edited copy; more to get wrong |
| **Keep edited files on the device** | Little extra work where the system supports it | Not possible the same way on every platform |

## Not affected

The real folder on desktop: there, edits follow the [sync rules](../architecture/sync-rules.md).

Decide this before shipping any virtual filesystem. The prototypes should record how each system behaves.
