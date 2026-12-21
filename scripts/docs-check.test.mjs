import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { check, relativeLinks } from "./docs-check.mjs";

const EMPTY_INDEX = "# Docs\n\n<!-- index:start -->\n\n<!-- index:end -->\n";
const doc = (extra = {}) => {
  const header = { title: "Title", status: "current", date: "2026-12-22", summary: "One sentence.", ...extra };
  return `---\n${Object.entries(header).map(([key, value]) => `${key}: ${value}`).join("\n")}\n---\n\n# Title\n`;
};

function withRepo(files, run) {
  const root = mkdtempSync(join(tmpdir(), "docs-check-"));
  try {
    for (const [path, text] of Object.entries({ "docs/README.md": EMPTY_INDEX, ...files })) {
      mkdirSync(dirname(join(root, path)), { recursive: true });
      writeFileSync(join(root, path), text);
    }
    return run(root);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}

test("--write builds an index that then passes", () => {
  withRepo({ "docs/product/scope.md": doc() }, (root) => {
    assert.match(check(root).join("\n"), /index is out of date/);
    assert.deepEqual(check(root, { write: true }), []);
    assert.deepEqual(check(root), []);
    assert.match(readFileSync(join(root, "docs/README.md"), "utf8"), /\[Title\]\(product\/scope\.md\) \| current/);
  });
});

test("reports missing headers, wrong statuses and missing evidence", () => {
  withRepo(
    {
      "docs/product/a.md": "# No header\n",
      "docs/decisions/0001-a.md": doc({ status: "current" }),
      "docs/research/b.md": doc(),
    },
    (root) => {
      const problems = check(root, { write: true }).join("\n");
      assert.match(problems, /product\/a\.md: has no header/);
      assert.match(problems, /0001-a\.md: status "current"/);
      assert.match(problems, /research\/b\.md: research needs "evidence"/);
    },
  );
});

test("reports duplicate decision numbers and broken links anywhere", () => {
  withRepo(
    {
      "AGENTS.md": "[gone](docs/gone.md)\n",
      "docs/decisions/0001-a.md": doc({ status: "open" }),
      "docs/decisions/0001-b.md": doc({ status: "open" }),
    },
    (root) => {
      const problems = check(root, { write: true }).join("\n");
      assert.match(problems, /AGENTS\.md: broken link docs\/gone\.md/);
      assert.match(problems, /number 0001 is also used/);
    },
  );
});

test("ignores external links, anchors and code", () => {
  const text = "[a](https://x.y) [b](#c) `[d](e.md)` [f](g.md#h)\n```\n[i](j.md)\n```\n";
  assert.deepEqual(relativeLinks(text), ["g.md#h"]);
});
