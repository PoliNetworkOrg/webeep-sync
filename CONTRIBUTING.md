# Contributing

## Setup

You need Git and [mise](https://mise.jdx.dev), which installs the pinned Node, pnpm and Rust versions.

```sh
git clone https://github.com/PoliNetworkOrg/webeep-sync.git
cd webeep-sync
mise install
mise run check
```

## Workflow

1. Pick an issue from [Start here](https://github.com/orgs/PoliNetworkOrg/projects/12/views/2) on the project board, or open
   one before starting something larger than a small fix. Assign yourself and move it to In Progress. Don't move issues
   between Blocked and Ready by hand: set "blocked by" on the issue, and a
   [workflow](.github/workflows/board-status.yml) updates the board when an issue closes or reopens, and once a day.
2. Work on a branch and open a pull request against `main`. Drafts are welcome early.
3. Use [conventional commits](https://www.conventionalcommits.org) for the pull request title: it becomes the commit.
4. Someone else reviews it. Changes to the core or to its interface affect both apps, so tag people from both.

Keep pull requests small enough to review in one sitting.

## Code written with AI

It's welcome, on the same terms as any other code:

- You can explain every line, and you answer the review yourself.
- Tests come with the change, and you ran them.
- Large generated imports are split into reviewable steps.

## Prototypes

A prototype answers one question with throwaway code.

1. The issue fixes the question, the pass criteria and a time limit before work starts.
2. Code goes in `prototypes/<name>/`, with a README that says how to run it.
3. It ends with a report in `docs/prototypes/`, copied from [the template](docs/prototypes/template.md). A failed
   prototype with a clear report is a good result.
4. Once the report is merged and the decision taken, delete the code. Git keeps it.

## Writing docs

People and AI agents both read these, so they need to be easy to scan and safe to trust.

Every file in `docs/` starts with this header:

```yaml
---
title: Short title
status: draft
date: 2026-12-22
summary: One sentence that says what the reader learns.
---
```

| Folder | Holds | Statuses |
| --- | --- | --- |
| `decisions/` | One choice per file, numbered | `open`, `proposed`, `accepted`, `superseded` |
| Everything else | Scope, architecture, research, reports, meetings | `draft`, `current`, `superseded` |

- **One home per fact.** Link to it from elsewhere instead of repeating it.
- **Start with the answer**, then the reasons.
- **Say how you know.** Research files carry `evidence`: `desk` (read about it), `source` (read the code) or `tested`
  (ran it). The date is when it was checked.
- **Don't rewrite history.** When an accepted decision changes, write a new one and mark the old one `superseded` with a
  link.
- Run `mise run docs` after adding a file or changing a header. CI fails if the index is stale or a link is broken.

### Making a decision

Open an issue, discuss it there, and record the result in `docs/decisions/` through a pull request. Merging a file with
status `accepted` is what makes it a decision.

## Security

Don't open a public issue for a vulnerability, in this project or in the older apps. Use GitHub's
private vulnerability reporting, or contact the maintainer of the app concerned.
