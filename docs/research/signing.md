---
title: Code signing
status: current
date: 2026-12-21
evidence: desk
summary: PoliNetwork's Apple account covers macOS and iOS. Windows can start unsigned, with free options once a first version exists.
---

# Code signing

## macOS and iOS

PoliNetwork has an Apple Developer account, already used for v1. macOS builds are signed and notarized, so they open and
update without warnings.

## Windows

Signing is not strictly required: v1 never was signed. It brings a publisher name, a reputation that carries over between
releases, and fewer false alarms from antivirus software. Without it, every new version starts from zero with SmartScreen.

| Option | Cost | Publisher shown | Notes |
| --- | --- | --- | --- |
| [SignPath Foundation](https://signpath.org/terms) | Free for open source | SignPath Foundation | Needs an existing release; each release is approved by hand |
| [Microsoft Store](https://learn.microsoft.com/en-us/windows/apps/publish/whats-new-company-developer) (MSIX) | Free registration | PoliNetwork | No warnings for Store installs; the Store does the updates |
| [Certum Open Source](https://shop.certum.eu/open-source-code-signing-on-simplysign.html) | About €49 a year | A person's name | Yearly renewal |
| [Azure Artifact Signing](https://learn.microsoft.com/en-us/azure/artifact-signing/quickstart#prerequisites) | US$9.99 a month | PoliNetwork | Best integration with [Tauri](https://tauri.app/distribute/sign/windows/#azure-artifact-signing); needs the association's documents |

**Suggested order:** release the first builds unsigned or through WinGet, then apply to SignPath, and consider the Store as a
second channel.

- Signing does not remove SmartScreen warnings at once. [Reputation builds over time](https://learn.microsoft.com/en-us/windows/apps/package-and-deploy/smartscreen-reputation),
  even with expensive certificates.
- Tauri's update signature is separate, and always required. It has its own key: see
  [decision 0008](../decisions/0008-updates-and-distribution.md).
- With SignPath, create the update signature after signing the file, because signing changes it.
