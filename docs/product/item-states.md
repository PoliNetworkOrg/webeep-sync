---
title: Item states
status: draft
date: 2026-12-22
summary: The three states a file or folder can be in, how folders pass them down, and the edge cases to settle.
---

# Item states

Every file and folder shows one of three states, with the same names and icons on every platform.

| State | Meaning | Available offline | The app may remove the local copy |
| --- | --- | --- | --- |
| **Online only** | Known, not on this device | No | There is none |
| **Downloaded** | On this device because someone opened or downloaded it | Yes | Yes on mobile, to free space |
| **Kept synced** | Stays on this device and follows WeBeep | Yes, once downloaded | No |

## Two facts, one label

Behind the label are two independent facts. Code should store these, not the label:

- **Is there a local copy?** This is what the disk says.
- **Is it kept?** This is what the user asked for.

A kept file that has not arrived yet is therefore *kept synced* and *waiting* or *downloading*. Progress and errors are
shown on top of the state; they are not extra states.

## Folders

- Keeping a course or folder synced applies to everything inside, including files that teachers add later.
- An item can be kept because of itself or because of a parent. The UI shows which, since you can't switch off an
  inherited one on the item.
- A folder with some items on the device shows a partial state.

## Defaults

- **Desktop:** selected courses are kept synced.
- **Mobile:** everything is online only.

## To settle

- Can a user exclude one file from a kept folder?
- When a course stops being kept, do its files stay as *downloaded* or go away? On desktop they must stay.
- How large can the mobile cache of *downloaded* files grow, and which ones go first? Proposed: a user-set limit,
  least recently opened first.
