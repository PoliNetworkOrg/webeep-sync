// Sets Blocked or Ready on the project board from the "blocked by" relations of this repository's open issues.
// Usage: GH_TOKEN=... node scripts/board-status.mjs [--dry-run]
import { pathToFileURL } from "node:url";

const API = "https://api.github.com";
const REPOSITORY = "PoliNetworkOrg/webeep-sync";
const PROJECT_ID = "PVT_kwDOBUHD3M4Bws8q"; // https://github.com/orgs/PoliNetworkOrg/projects/12
const FIELD = "Status";
const BLOCKED = "Blocked";
const READY = "Ready";

const ITEM = `
  id
  isArchived
  fieldValueByName(name: "${FIELD}") { ... on ProjectV2ItemFieldSingleSelectValue { name } }
  content { ... on Issue { number state repository { nameWithOwner } } }`;
const BOARD_QUERY = `query ($project: ID!, $after: String) {
  node(id: $project) { ... on ProjectV2 {
    field(name: "${FIELD}") { ... on ProjectV2SingleSelectField { id options { id name } } }
    items(first: 100, after: $after) { pageInfo { hasNextPage endCursor } nodes { ${ITEM} } }
  } }
}`;
const ITEM_QUERY = `query ($item: ID!) { node(id: $item) { ... on ProjectV2Item { ${ITEM} } } }`;
const UPDATE = `mutation ($project: ID!, $item: ID!, $field: ID!, $option: String!) {
  updateProjectV2ItemFieldValue(
    input: { projectId: $project, itemId: $item, fieldId: $field, value: { singleSelectOptionId: $option } }
  ) { projectV2Item { id } }
}`;

/** The status to write, or null to leave it alone. Any status except Blocked, Ready or empty belongs to people. */
export function nextStatus(status, openBlockers) {
  if (status !== null && status !== BLOCKED && status !== READY) return null;
  const wanted = openBlockers > 0 ? BLOCKED : READY;
  return wanted === status ? null : wanted;
}

/** The issue behind a board item, or null if it is not an open issue of this repository. */
export function openIssue(item) {
  const { number, state, repository } = item?.content ?? {};
  if (item?.isArchived || state !== "OPEN" || repository?.nameWithOwner !== REPOSITORY) return null;
  return { item: item.id, number, status: item.fieldValueByName?.name ?? null };
}

export function optionIds(field) {
  const ids = {};
  for (const name of [BLOCKED, READY]) {
    ids[name] = field?.options?.find((option) => option.name === name)?.id;
    if (!ids[name]) throw new Error(`The board has no "${name}" option in a single-select field called "${FIELD}"`);
  }
  return ids;
}

function client(token, fetch) {
  const request = async (url, options = {}) => {
    const response = await fetch(url, {
      ...options,
      headers: { accept: "application/vnd.github+json", authorization: `Bearer ${token}` },
      signal: AbortSignal.timeout(30_000),
    });
    if (!response.ok) throw new Error(`${options.method ?? "GET"} ${url}: ${response.status} ${await response.text()}`);
    return response;
  };
  return {
    async graphql(query, variables) {
      const response = await request(`${API}/graphql`, { method: "POST", body: JSON.stringify({ query, variables }) });
      const { data, errors } = await response.json();
      if (errors?.length) throw new Error(`GraphQL: ${errors.map((error) => error.message).join("; ")}`);
      return data;
    },
    async list(path) {
      const all = [];
      let url = `${API}${path}?per_page=100`;
      while (url) {
        const response = await request(url);
        all.push(...(await response.json()));
        url = /<([^>]+)>;\s*rel="next"/.exec(response.headers.get("link") ?? "")?.[1];
      }
      return all;
    },
  };
}

async function readBoard({ graphql }) {
  const items = [];
  let field;
  let after = null;
  do {
    const { node } = await graphql(BOARD_QUERY, { project: PROJECT_ID, after });
    if (!node?.items) throw new Error(`Project ${PROJECT_ID} was not found, or the token cannot read it`);
    field = node.field;
    items.push(...node.items.nodes);
    after = node.items.pageInfo.hasNextPage ? node.items.pageInfo.endCursor : null;
  } while (after);
  return { field, options: optionIds(field), items };
}

export async function syncBoard({ token, dryRun = false, fetch = globalThis.fetch, log = console.log }) {
  const github = client(token, fetch);
  const { field, options, items } = await readBoard(github);
  const issues = items.map(openIssue).filter(Boolean);

  // Every read comes before the first write, so a failed read changes nothing.
  const changes = [];
  for (const issue of issues) {
    const blockers = await github.list(`/repos/${REPOSITORY}/issues/${issue.number}/dependencies/blocked_by`);
    const openBlockers = blockers.filter((blocker) => blocker.state === "open").length;
    const to = nextStatus(issue.status, openBlockers);
    log(`#${issue.number}: ${issue.status ?? "empty"}, ${openBlockers} open blocker(s) -> ${to ?? "no change"}`);
    if (to) changes.push({ ...issue, openBlockers, to });
  }

  let written = 0;
  for (const { item, number, openBlockers, to } of dryRun ? [] : changes) {
    // Someone may have moved or closed the issue since the board was read.
    const now = openIssue((await github.graphql(ITEM_QUERY, { item })).node);
    if (!now || nextStatus(now.status, openBlockers) !== to) {
      log(`#${number}: changed on the board in the meantime, skipped`);
      continue;
    }
    await github.graphql(UPDATE, { project: PROJECT_ID, item, field: field.id, option: options[to] });
    log(`#${number}: set to ${to}`);
    written += 1;
  }
  const result = dryRun ? `dry run, ${changes.length} change(s) to make` : `${written} change(s) made`;
  log(`board: ${items.length} item(s), ${issues.length} open issue(s) checked, ${result}`);
  return { changes, written };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const unknown = process.argv.slice(2).filter((argument) => argument !== "--dry-run");
  if (unknown.length) throw new Error(`Unknown argument: ${unknown.join(" ")}`);
  if (!process.env.GH_TOKEN) throw new Error("GH_TOKEN is not set");
  await syncBoard({ token: process.env.GH_TOKEN, dryRun: process.argv.includes("--dry-run") });
}
