---
title: Package managers
status: current
date: 2026-12-21
evidence: desk
summary: Our own APT and RPM repositories plus the AUR cover Linux at launch. WinGet works unsigned; Homebrew needs a notarized app.
---

# Package managers

## Linux

There is no updater inside the app on Linux. The package manager does it.

| Channel | Reaches | Review | Verdict |
| --- | --- | --- | --- |
| Our own APT and RPM repositories | Ubuntu, Debian, Fedora | None | **At launch** |
| AUR (`-bin` package) | Arch | None up front | **At launch** |
| `.deb` and `.rpm` downloads | Everyone | None | Kept, updated by hand |
| Fedora COPR | Fedora | None | Alternative to our RPM repository |
| Flathub | Every distribution | A person reviews the first version | Later |
| Snap Store | Mostly Ubuntu | Automatic, manual for some permissions | Later, if asked for |
| nixpkgs | NixOS | Reviewed pull request | Left to the community |
| Official Debian, Ubuntu, Fedora | Everyone | Sponsors, slow release cycles | No |
| AppImage | Every distribution | None | Not at first: no updates |

- The repositories can be hosted for free on GitHub Pages, Cloudsmith's open source plan or the openSUSE Build Service. The
  release workflow publishes to them.
- Flathub and Snap run apps in a sandbox. Tray icon, start at login, keyring and a freely chosen sync folder all need
  [special handling](https://flatpak.github.io/xdg-desktop-portal/docs/).
- Build on the oldest supported system that has [WebKitGTK 4.1](https://v2.tauri.app/distribute/debian/).

## WinGet

- Signing is optional. [Validation](https://github.com/microsoft/winget-pkgs/blob/master/doc/Validation.md) checks the
  file's hash, scans it, and tests a silent install.
- Installing this way usually avoids the browser's SmartScreen warning. Windows policies can still block unsigned apps.
- `wingetcreate update --submit` in the release workflow publishes new versions.

## Homebrew

- Apps have to [pass Gatekeeper](https://docs.brew.sh/Acceptable-Casks), so they must be notarized. Ours will be.
- The official repository expects about 225 stars, or 90 forks, when
  [authors submit their own app](https://docs.brew.sh/Package-Acceptance-Policy). Start with a PoliNetwork tap, updated by the
  release workflow.
