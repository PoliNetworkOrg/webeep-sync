import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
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

test("--write repairs the index after a document is renamed", () => {
  withRepo({ "docs/product/old.md": doc() }, (root) => {
    check(root, { write: true });
    renameSync(join(root, "docs/product/old.md"), join(root, "docs/product/new.md"));
    assert.match(check(root).join("\n"), /broken link product\/old\.md/);
    assert.deepEqual(check(root, { write: true }), []);
  });
});

test("rejects a title that would break the index table", () => {
  withRepo({ "docs/product/a.md": doc({ title: "Desktop | Mobile" }) }, (root) => {
    assert.match(check(root, { write: true }).join("\n"), /title contains "\|"/);
  });
});

test("finds links with titles, angle brackets and references", () => {
  const text = '[a](b.md "Title") [c](<d.md>) [e][ref]\n\n[ref]: f.md\n';
  assert.deepEqual(relativeLinks(text), ["b.md", "d.md", "f.md"]);
});

test("ignores links inside longer and tilde fences", () => {
  assert.deepEqual(relativeLinks("````md\n```\n[a](b.md)\n```\n````\n~~~\n[c](d.md)\n~~~\n"), []);
});

test("ignores external links, anchors and code", () => {
  const text = "[a](https://x.y) [b](#c) `[d](e.md)` [f](g.md#h)\n```\n[i](j.md)\n```\n";
  assert.deepEqual(relativeLinks(text), ["g.md#h"]);
});
