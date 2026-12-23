---
title: Sync rules
status: draft
date: 2026-12-23
summary: What the core does when a file changes on WeBeep, on the device, or on both, and how it writes files safely.
---

# Sync rules

These rules combine the two most careful engines among the existing apps: `webeep-sync-v2`'s planner
([plan.rs](https://github.com/KeyElleLF/webeep-sync-v2/blob/main/src-tauri/src/sync/plan.rs)) and Beepbar's written
[sync behavior](https://github.com/T-vaccari/Beepbar/blob/main/docs/sync-behavior.en.md). They are a proposal until the
core implements and tests them.

## Guarantees

1. No local file is overwritten or deleted without the user's choice.
2. Only what WeBeep actually returned counts. A course that failed to load changes nothing on disk.
3. Each action checks the file again right before it runs.
4. An app update never reorganizes files.

## Comparing three things

For each file, the core compares **WeBeep now**, the **file on disk now**, and the **baseline** recorded at the last
download.

| WeBeep | On disk | Action |
| --- | --- | --- |
| New | Nothing there | Download |
| New | A file never tracked, same size **and** date | Adopt it without downloading (files left by v1) |
| New | A different file with that name | Keep both; see conflicts |
| Unchanged | Unchanged | Nothing |
| Unchanged | Edited | Leave it, and keep the old baseline |
| Unchanged | Missing | Download again if kept synced |
| Changed | Unchanged | Download and replace |
| Changed | Edited | Conflict |
| Moved to another folder | Unchanged | Move the local file |
| Moved to another folder | Edited | Leave the edited file, download the new one in its new place |
| Removed | Any | Keep the file and say so |

Keeping the old baseline for edited files matters: it is how a later change on WeBeep is recognized as a conflict.

Size alone is not enough to adopt a file: a PDF exported again can have the same size. v1 sets each file's date to the one
from WeBeep, so comparing both works for its files.

## Conflicts

The student's version stays where it is. The new version is saved next to it with a name that says so. The two existing
engines differ here: v2 always writes the copy alongside, Beepbar stores it apart and asks. Proposed for version 1:
alongside, because it needs no extra UI.

## Identity

v2 identifies a file by its module ID and its path inside the module, not by the local folder it ends up in. Course and
section names can therefore change without losing track of it. A file renamed inside its module looks like one removed and
one added, unless the contents can be matched.

To detect changes, use `contenthash` when present, otherwise modification time and size. See
[WeBeep API](webeep-api.md#files).

## When something fails

Proposed: a failure stops only what it affects.

- A file that fails is marked as failed, with the reason, and the others continue. The same goes for a course that does not
  load.
- The whole sync stops only for a cause that affects every file: signed out, offline, WeBeep unavailable or storage full.
- A sync with failures says so. It does not report success, or blame the connection for one bad file.

v1 does the opposite: any failed file except a missing one (404)
[cancels the rest](https://github.com/toto04/webeep-sync/blob/eabae4471b32660358c8bf95a985473f145d160a/src/modules/download.ts#L305-L317),
and a server error on one file is shown as "cannot reach the server". Some users
[traced a blocked sync to a single file](https://github.com/toto04/webeep-sync/issues/149).

## Writing files

- Download to a temporary file on the same disk, check the size, then rename into place.
- Names come from WeBeep and are untrusted: remove `..`, separators and characters or names Windows reserves.
- On a crash, the next start either completes or discards the temporary file.

## Tests

The rules are a pure function: inputs in, list of actions out, no disk or network. Test them with a table of cases, and
use the same cases for a TypeScript client if mobile needs one. Beepbar and `webeep-sync-rs` both have case collections
to learn from.
