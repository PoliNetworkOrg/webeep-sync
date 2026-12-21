# Documentation

Everything we know and have decided about the project. The tables below are generated from the header of each document.

- **New here?** Read the scope, then the architecture overview.
- **What is settled?** Decisions with status `accepted`. Anything `open` or `proposed` can still change.
- **Adding something?** Follow [Writing docs](../CONTRIBUTING.md#writing-docs), then run `mise run docs`.

<!-- index:start -->

### Start here

| Document | Status | Summary |
| --- | --- | --- |
| [Roadmap](roadmap.md) | draft | The order of work, from foundation and prototypes to the first public release. |

### Product

| Document | Status | Summary |
| --- | --- | --- |
| [Glossary](product/glossary.md) | current | The words used in docs, code and UI, including Moodle terms. |
| [Item states](product/item-states.md) | draft | The three states a file or folder can be in, how folders pass them down, and the edge cases to settle. |
| [Scope](product/scope.md) | draft | Who the apps are for, what version 1 does, and what stays out. |
| [Screens](product/screens.md) | draft | The screens both apps have, and how each one should behave on desktop and on mobile. |

### Architecture

| Document | Status | Summary |
| --- | --- | --- |
| [Core interface](architecture/core-interface.md) | draft | First sketch of the TypeScript contract between the UI and the core, with the questions to settle before using it. |
| [Architecture overview](architecture/overview.md) | draft | The parts of the system, what each one is responsible for, and what depends on decisions still open. |
| [Sync rules](architecture/sync-rules.md) | draft | What the core does when a file changes on WeBeep, on the device, or on both, and how it writes files safely. |
| [WeBeep API](architecture/webeep-api.md) | draft | How the apps sign in to WeBeep, which web service functions they use, and what is known about files and errors. |

### Decisions

| Document | Status | Summary |
| --- | --- | --- |
| [0001 One repository, called WeBeep Sync](decisions/0001-one-repository.md) | accepted | Core, desktop, mobile and docs live together in PoliNetworkOrg/webeep-sync, a new repository with the original name. |
| [0002 PoliMi only](decisions/0002-polimi-only.md) | accepted | The apps support WeBeep and no other Moodle site. |
| [0003 Desktop on Tauri, React and Rust](decisions/0003-desktop-stack.md) | proposed | Build the desktop app with Tauri 2, a React UI and a Rust core. The kickoff call leaned this way. |
| [0004 Mobile on React Native with Expo](decisions/0004-mobile-stack.md) | proposed | Build one mobile app for iOS and Android with React Native and Expo. The kickoff call leaned this way. |
| [0005 Rust or TypeScript core on mobile](decisions/0005-mobile-core.md) | open | Two prototypes decide whether mobile uses the Rust core through native bindings or a TypeScript client. |
| [0006 Share UI logic, write screens twice](decisions/0006-ui-sharing.md) | proposed | Desktop and mobile share hooks, states, strings and design tokens, but each has its own components. |
| [0007 A real folder first, virtual filesystems later](decisions/0007-virtual-filesystems.md) | proposed | Version 1 has an in-app browser and a real synced folder on desktop. Virtual filesystems follow where they work well. |
| [0008 Automatic updates and distribution](decisions/0008-updates-and-distribution.md) | proposed | Built-in updates on Windows and macOS, package managers on Linux, the stores on mobile, and a path for v1 users. |
| [0009 License and reuse of existing code](decisions/0009-license.md) | proposed | GPL-3.0 with an App Store exception, agreed by every author whose code is reused. No code is copied until this is accepted. |
| [0010 Recordings stay out of version 1](decisions/0010-recordings.md) | proposed | Lecture recordings and transcription become a separate add-on after version 1, once PoliMi's position is clear. |
| [0011 Compatibility with v1's folder layout](decisions/0011-v1-folder-layout.md) | open | Whether the new app must produce exactly v1's folders and names, or can take over an existing folder once. |
| [0012 Editing files in virtual folders](decisions/0012-edits-in-virtual-folders.md) | open | What happens when a student annotates a PDF in a virtual folder, where the system may remove the local copy. |

### Prototypes

| Document | Status | Summary |
| --- | --- | --- |
| [Prototype report template](prototypes/template.md) | current | Copy this file to report on a prototype. |

### Research

| Document | Status | Summary |
| --- | --- | --- |
| [Existing WeBeep apps](research/existing-apps.md) | current | The nine earlier apps compared, and what each one has that is worth learning from. |
| [Mobile stack](research/mobile-stack.md) | current | React Native with Expo compared with Flutter, Tauri mobile and Kotlin Multiplatform, and how it would call Rust. |
| [Package managers](research/packaging.md) | current | Our own APT and RPM repositories plus the AUR cover Linux at launch. WinGet works unsigned; Homebrew needs a notarized app. |
| [Recordings and transcription](research/recordings.md) | current | What a recordings add-on would need. The hard parts are a second login and transcription on three systems, not the plugin itself. |
| [Code signing](research/signing.md) | current | PoliNetwork's Apple account covers macOS and iOS. Windows can start unsigned, with free options once a first version exists. |
| [Sharing UI between Tauri and React Native](research/ui-sharing.md) | current | Running React Native components inside Tauri works but suits a polished desktop app poorly. Sharing hooks and tokens is the better trade. |
| [Updates and migration from v1](research/updates-and-migration.md) | current | How v1 users could move to the new app on each system. Verified by reading code only, never on real computers. |
| [Virtual filesystems](research/virtual-filesystems.md) | current | Showing WeBeep in the file manager is feasible on Android, macOS, Windows and iOS, in that order of ease, and not worth it on Linux. |

### Meetings

| Document | Status | Summary |
| --- | --- | --- |
| [Kickoff call, 21 December 2026](meetings/2026-12-21-kickoff.md) | draft | What the first call settled, where it was leaning, and what it left open. To be completed by those who attended. |

<!-- index:end -->
