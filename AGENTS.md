# Agent instructions

WeBeep Sync: a desktop sync app and a mobile app for PoliMi students, over one core. The project is in its prototype
phase, so most of what the docs describe does not exist yet. "v1" always means the original Electron app,
[toto04/webeep-sync](https://github.com/toto04/webeep-sync).

## Before you change anything

1. Find the relevant document in the [index](docs/README.md). It lists every document with its status and a summary, so
   open only what you need.
2. Check the status of any decision you rely on. Only `accepted` is settled. `proposed` and `open` are not: ask, or say
   which assumption you made.
3. Read [CONTRIBUTING.md](CONTRIBUTING.md) for the workflow and the rules for writing docs.

## Where things are

| Path | Holds |
| --- | --- |
| `docs/` | Scope, architecture, decisions, research, prototype reports |
| `fixtures/` | A mock WeBeep server with invented courses |
| `crates/webeep-core/` | The shared Rust core (empty for now) |
| `packages/ui-shared/` | The draft core interface and its mock, for both apps |
| `prototypes/` | Throwaway experiments, one folder each; never imported by product code |
| `scripts/` | Repository tooling |

The other folders named in the [architecture overview](docs/architecture/overview.md#parts) are planned. Create them with
the first change that needs them, not before.

## Commands

```sh
mise install      # toolchain
mise run check    # everything CI runs
mise run mock     # a fake WeBeep to develop against
mise run docs     # rebuild the index after adding a document or editing its header
```

## Rules

- **Never commit** WeBeep tokens, cookies, real course content, or names of students and teachers. Fixtures are synthetic.
- **Never call the real WeBeep** from tests or CI.
- **Never log a token**, including inside a file URL.
- Do not write to a user's WeBeep account: no enrolling, posting or submitting.
- Do not copy code from the older WeBeep apps until the license decision is `accepted`. Reading them is fine.
- Keep research and decisions apart: research says what we found, decisions say what we chose.
- Do not present something as working unless you ran it. Say what you did not test.
- Conventional commits: `feat(core): …`, `fix(desktop): …`, `docs: …`. Work on a branch and open a pull request.
