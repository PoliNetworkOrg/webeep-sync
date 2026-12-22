---
title: Glossary
status: current
date: 2026-12-22
summary: The words used in docs, code and UI, including Moodle terms.
---

# Glossary

| Term | Meaning |
| --- | --- |
| **WeBeep** | Politecnico di Milano's Moodle site, `webeep.polimi.it` |
| **BeeP** | The platform WeBeep replaced in 2021 |
| **v1** | The original Electron app, [toto04/webeep-sync](https://github.com/toto04/webeep-sync) |
| **Course, section, module, file** | Moodle's hierarchy. A section is a block on the course page; a module is one entry in it, and can hold several files |
| **Token** | The WeBeep key an app gets after sign-in. It gives access to the account's courses, so it is treated like a password |
| **Core** | The code that talks to WeBeep and decides what to download, with no UI |
| **Core interface** | The TypeScript contract between the UI and the core |
| **Index** | The local database of courses and files, whether or not they are downloaded |
| **Baseline** | What we recorded about a file when we last downloaded it. Comparing it with the disk and with WeBeep shows who changed what |
| **Conflict** | A file changed both by the student and on WeBeep |
| **Kept synced, downloaded, online only** | See [item states](item-states.md) |
| **Virtual filesystem** | Files shown in the system file manager that download when opened |
| **File Provider** | Apple's API for virtual filesystems, on macOS and iOS |
| **DocumentsProvider** | Android's equivalent, shown in the system file picker |
| **Cloud Files API** | Windows' equivalent, also called `cfapi` |
| **UniFFI** | Mozilla's tool that generates Swift and Kotlin bindings for a Rust library |
