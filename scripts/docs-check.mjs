// Checks the headers and links of the documentation, and keeps the index in docs/README.md up to date.
// Usage: node scripts/docs-check.mjs [--write]
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, dirname, join, relative, resolve, sep } from "node:path";
import { pathToFileURL } from "node:url";

const INDEX = "docs/README.md";
const START = "<!-- index:start -->";
const END = "<!-- index:end -->";
const SECTIONS = [
  ["", "Start here"],
  ["product", "Product"],
  ["architecture", "Architecture"],
  ["decisions", "Decisions"],
  ["prototypes", "Prototypes"],
  ["research", "Research"],
  ["meetings", "Meetings"],
];
const DECISION_STATUSES = ["open", "proposed", "accepted", "superseded"];
const DOC_STATUSES = ["draft", "current", "superseded"];
const EVIDENCE = ["desk", "source", "tested"];
const SKIPPED_DIRS = new Set([".git", "node_modules", "target", "dist"]);

export function parseHeader(text) {
  const match = /^---\n([\s\S]*?)\n---\n/.exec(text);
  if (!match) return null;
  const header = {};
  for (const line of match[1].split("\n")) {
    const colon = line.indexOf(":");
    if (colon > 0) header[line.slice(0, colon).trim()] = line.slice(colon + 1).trim();
  }
  return header;
}

export function headerProblems(path, header) {
  if (!header) return ["has no header (--- title, status, date, summary ---)"];
  const problems = [];
  const section = path.split("/").length > 2 ? path.split("/")[1] : "";
  for (const key of ["title", "status", "date", "summary"]) {
    if (!header[key]) problems.push(`header is missing "${key}"`);
  }
  const statuses = section === "decisions" ? DECISION_STATUSES : DOC_STATUSES;
  if (header.status && !statuses.includes(header.status)) {
    problems.push(`status "${header.status}" is not one of: ${statuses.join(", ")}`);
  }
  if (header.date && !/^\d{4}-\d{2}-\d{2}$/.test(header.date)) problems.push("date is not YYYY-MM-DD");
  if (header.summary?.length > 200) problems.push("summary is longer than 200 characters");
  for (const key of ["title", "summary"]) {
    if (header[key]?.includes("|")) problems.push(`${key} contains "|", which breaks the index`);
  }
  if (section === "research" && !EVIDENCE.includes(header.evidence)) {
    problems.push(`research needs "evidence": ${EVIDENCE.join(", ")}`);
  }
  if (section === "decisions" && !/^\d{4}-[a-z0-9-]+\.md$/.test(basename(path))) {
    problems.push("decision file names look like 0001-short-title.md");
  }
  return problems;
}

/** Relative link targets in a Markdown text, ignoring code blocks and inline code. */
export function relativeLinks(text) {
  const prose = text.replace(/^(`{3,}|~{3,})[\s\S]*?^\1/gm, "").replace(/`[^`\n]*`/g, "");
  const inline = prose.matchAll(/\]\(<?([^)\s>]+)>?(?:\s+["'][^)]*)?\)/g);
  const references = prose.matchAll(/^\[[^\]]+\]:\s*<?([^\s>]+)/gm);
  return [...inline, ...references]
    .map((match) => match[1])
    .filter((target) => !/^([a-z]+:|#)/i.test(target));
}

export function buildIndex(docs) {
  const parts = [];
  for (const [folder, name] of SECTIONS) {
    const inFolder = docs.filter((doc) => dirname(doc.path) === (folder ? `docs/${folder}` : "docs"));
    if (inFolder.length === 0) continue;
    const rows = inFolder.map(
      ({ path, header }) => `| [${header.title}](${path.slice("docs/".length)}) | ${header.status} | ${header.summary} |`,
    );
    parts.push(`### ${name}\n\n| Document | Status | Summary |\n| --- | --- | --- |\n${rows.join("\n")}`);
  }
  return parts.join("\n\n");
}

function markdownFiles(root, folder = root) {
  return readdirSync(folder, { withFileTypes: true }).flatMap((entry) => {
    const path = join(folder, entry.name);
    if (entry.isDirectory()) return SKIPPED_DIRS.has(entry.name) ? [] : markdownFiles(root, path);
    return entry.name.endsWith(".md") ? [relative(root, path).split(sep).join("/")] : [];
  });
}

export function check(root, { write = false } = {}) {
  const problems = [];
  const docs = [];
  const numbers = new Map();
  const checkLinks = (path, text) => {
    for (const target of relativeLinks(text)) {
      const file = decodeURI(target.split("#")[0]);
      if (!existsSync(resolve(root, dirname(path), file))) problems.push(`${path}: broken link ${target}`);
    }
  };
  for (const path of markdownFiles(root).sort()) {
    if (path === INDEX) continue;
    const text = readFileSync(join(root, path), "utf8").replaceAll("\r\n", "\n");
    checkLinks(path, text);
    if (!path.startsWith("docs/")) continue;
    if (!SECTIONS.some(([folder]) => dirname(path) === (folder ? `docs/${folder}` : "docs"))) {
      problems.push(`${path}: is in a folder the index does not know`);
      continue;
    }
    const header = parseHeader(text);
    const found = headerProblems(path, header);
    problems.push(...found.map((problem) => `${path}: ${problem}`));
    if (header) docs.push({ path, header });
    if (path.startsWith("docs/decisions/")) {
      const number = basename(path).slice(0, 4);
      if (numbers.has(number)) problems.push(`${path}: number ${number} is also used by ${numbers.get(number)}`);
      numbers.set(number, path);
    }
  }

  const index = readFileSync(join(root, INDEX), "utf8").replaceAll("\r\n", "\n");
  const start = index.indexOf(START);
  const end = index.indexOf(END);
  if (start < 0 || end < start) return [...problems, `${INDEX}: the index markers are missing`];
  const body = buildIndex(docs);
  const updated = `${index.slice(0, start + START.length)}\n\n${body ? `${body}\n\n` : ""}${index.slice(end)}`;
  checkLinks(INDEX, write ? updated : index);
  if (updated !== index) {
    if (write) writeFileSync(join(root, INDEX), updated);
    else problems.push(`${INDEX}: the index is out of date, run "mise run docs"`);
  }
  return problems;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const problems = check(process.cwd(), { write: process.argv.includes("--write") });
  for (const problem of problems) console.error(problem);
  console.log(problems.length ? `${problems.length} problem(s)` : "docs: ok");
  process.exitCode = problems.length ? 1 : 0;
}
