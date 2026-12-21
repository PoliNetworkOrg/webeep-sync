---
title: Virtual filesystems
status: current
date: 2026-12-22
evidence: desk
summary: Showing WeBeep in the file manager is feasible on Android, macOS, Windows and iOS, in that order of ease, and not worth it on Linux.
---

# Virtual filesystems

Showing WeBeep files in the system file manager, downloaded when opened, is feasible everywhere except Linux. Each platform
needs its own native code. Nothing here has been built yet: the [prototypes](../roadmap.md#prototypes) test it.

| Platform | Mechanism | Feasible | Main limits |
| --- | --- | --- | --- |
| Android | DocumentsProvider | Easiest | Shown in the system file picker, not as a normal folder; we build "keep synced" |
| macOS | File Provider | Yes | Swift extension inside a Tauri app; signing |
| Windows | Cloud Files API | Yes | Low-level; NTFS only |
| iOS | File Provider | Yes, tightly | 20 MB of memory; no system "keep downloaded" |
| Linux | FUSE | Skip | No common desktop integration |

## Android

- Written in Kotlin. [Google's guide](https://developer.android.com/guide/topics/providers/create-document-provider) allows
  downloading inside `openDocument`, checking regularly for cancellation.
- Slow folder listings can return cached items at once and announce that more is loading.
- The API has no idea of "offline" or "kept": the app has to manage that.
- Returning no roots hides the provider, which is how to handle a signed-out user.

## macOS

- Uses `NSFileProviderReplicatedExtension` (macOS 11+, iOS 16+). The system manages the local copies.
- [Keep downloaded](https://developer.apple.com/documentation/fileprovider/nsfileprovidercontentpolicy/downloadeagerlyandkeepdownloaded.md)
  exists from macOS 13. Third-party notes say folders pass it to their contents. **To check.**
- Tauri can include an extension in the app: a
  [widget plugin](https://docs.rs/crate/tauri-plugin-widgets/0.4.2/source/docs/guide/setup/macos.md) does it. No File Provider
  example with Tauri was found.
- The extension is sandboxed, so it shares files with the app through an app group. Forum reports describe trouble with app
  groups outside the App Store. **To check** with a notarized build.

## Windows

- [Cloud Files API](https://learn.microsoft.com/en-us/windows/win32/cfapi/build-a-cloud-file-sync-engine), from Windows 10
  version 1709. Placeholders, pinning and freeing space are built in.
- It works on NTFS drives only. A file that is not downloaded cannot be opened unless the app is running.
- The Rust wrapper [cloud-filter](https://docs.rs/cloud-filter) says it is experimental and not production-ready, and lists
  known bugs. The alternative is calling the API directly through Microsoft's `windows` crate.
- **Unknown:** whether registering the folder needs administrator rights or an MSIX package. Nextcloud writes registry keys
  for the whole machine, which normally needs an administrator.

## iOS

- Same API as macOS, so most Swift code can be shared.
- Apple staff state a [20 MB memory limit](https://developer.apple.com/forums/thread/739839) for the extension. Downloads
  must stream to disk. One developer reports crashes when listing folders with thousands of files.
- A JavaScript engine is unlikely to fit in that limit. No source tests it directly.
- "Keep downloaded" is listed for macOS only, and the system may remove files to free space. For kept items, the app would
  download them itself into storage shared with the extension.

## Linux

- FUSE can do it, but no file manager has a common way to show what is downloaded or kept.
- Nextcloud's version is still [described as experimental](https://help.nextcloud.com/t/linux-desktop-client-doesnt-support-virtual-files/244807)
  by its users.
- A normal synced folder is better here.

## Consequences

- Integration code is native on every platform, and should call shared logic instead of repeating it:
  [decision 0005](../decisions/0005-mobile-core.md).
- What to do with edited files is open: [decision 0012](../decisions/0012-edits-in-virtual-folders.md).
