---
title: 0001 One repository, called WeBeep Sync
status: accepted
date: 2026-12-22
summary: Core, desktop, mobile and docs live together in PoliNetworkOrg/webeep-sync, a new repository with the original name.
---

# 0001 One repository, called WeBeep Sync

## Decision

Everything lives in `PoliNetworkOrg/webeep-sync`. The product keeps the name of the original app, WeBeep Sync. The older
apps' repositories stay where they are.

## Why

- The core and the apps are linked at build time. A change to the core and to the screens that use it belongs in one pull
  request.
- PoliNetwork's web services are split because they talk over the network. That boundary does not exist here.
- Existing users already know the name. Keeping it also lets the macOS app and the Linux packages
  [update in place](../research/updates-and-migration.md).

## Consequences

- Desktop and mobile are versioned separately, with tags like `desktop-v2.0.0` and `mobile-v1.0.0`.
- `PoliNetworkOrg/webeep-sync` and `toto04/webeep-sync` share a name. Docs call the original "v1".
- v1's updater looks at `toto04/webeep-sync`, so that repository must stay available until its users have moved.
