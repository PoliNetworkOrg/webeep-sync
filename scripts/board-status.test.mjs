import assert from "node:assert/strict";
import { test } from "node:test";
import { nextStatus, openIssue, optionIds, syncBoard } from "./board-status.mjs";

const REPOSITORY = "PoliNetworkOrg/webeep-sync";
const FIELD = {
  id: "field",
  options: [
    { id: "blocked-id", name: "Blocked" },
    { id: "ready-id", name: "Ready" },
    { id: "progress-id", name: "In Progress" },
  ],
};

const boardItem = (number, status, { state = "OPEN", repository = REPOSITORY, isArchived = false } = {}) => ({
  id: `item-${number}`,
  isArchived,
  fieldValueByName: status && { name: status },
  content: { number, state, repository: { nameWithOwner: repository } },
});

/** An in-memory GitHub with two board items and one blocker per page. `beforeWrite` runs once the board was read. */
function fakeGitHub({ items, blockers = {}, field = FIELD, beforeWrite = () => {} }) {
  const writes = [];
  const fetch = async (url, { body, headers }) => {
    assert.equal(headers.authorization, "Bearer token");
    const { pathname, searchParams } = new URL(url);
    if (pathname !== "/graphql") {
      const all = blockers[pathname.split("/")[5]] ?? [];
      const page = Number(searchParams.get("page") ?? 1);
      const next = `<https://api.github.com${pathname}?page=${page + 1}>; rel="next"`;
      const headers = page < all.length ? { link: next } : {};
      return Response.json(all.slice(page - 1, page).map((state) => ({ state })), { headers });
    }
    const { query, variables } = JSON.parse(body);
    if (query.startsWith("mutation")) {
      writes.push([variables.item, variables.option]);
      const name = field.options.find((option) => option.id === variables.option).name;
      items.find((item) => item.id === variables.item).fieldValueByName = { name };
      return Response.json({ data: {} });
    }
    if (variables.item) {
      beforeWrite(items);
      return Response.json({ data: { node: items.find((item) => item.id === variables.item) } });
    }
    const start = Number(variables.after ?? 0);
    const pageInfo = { hasNextPage: start + 2 < items.length, endCursor: String(start + 2) };
    return Response.json({ data: { node: { field, items: { pageInfo, nodes: items.slice(start, start + 2) } } } });
  };
  return { writes, run: (options) => syncBoard({ token: "token", fetch, log: () => {}, ...options }) };
}

test("open blockers decide between Blocked and Ready", () => {
  for (const status of [null, "Ready"]) assert.equal(nextStatus(status, 1), "Blocked");
  for (const status of [null, "Blocked"]) assert.equal(nextStatus(status, 0), "Ready");
});

test("a status that is already right is not written again", () => {
  assert.equal(nextStatus("Blocked", 2), null);
  assert.equal(nextStatus("Ready", 0), null);
});

test("statuses set by people are never touched", () => {
  for (const status of ["In Progress", "In review", "Done", "Some new column"]) {
    assert.equal(nextStatus(status, 0), null);
    assert.equal(nextStatus(status, 1), null);
  }
});

test("only open issues of this repository count", () => {
  assert.deepEqual(openIssue(boardItem(1, null)), { item: "item-1", number: 1, status: null });
  assert.equal(openIssue(boardItem(1, "Ready", { state: "CLOSED" })), null);
  assert.equal(openIssue(boardItem(1, "Ready", { repository: "PoliNetworkOrg/other" })), null);
  assert.equal(openIssue(boardItem(1, "Ready", { isArchived: true })), null);
  assert.equal(openIssue({ id: "draft", content: {} }), null);
  assert.equal(openIssue({ id: "hidden", content: null }), null);
});

test("a missing field or option stops the run", async () => {
  assert.deepEqual(optionIds(FIELD), { Blocked: "blocked-id", Ready: "ready-id" });
  assert.throws(() => optionIds(null), /no "Blocked" option/);
  const field = { id: "field", options: [FIELD.options[0]] };
  await assert.rejects(fakeGitHub({ items: [boardItem(1, null)], field }).run(), /no "Ready" option/);
});

test("reads every page, writes only changes, and does nothing the second time", async () => {
  const items = [
    boardItem(1, "Ready"),
    boardItem(2, "Blocked"),
    boardItem(3, "In Progress"),
    boardItem(4, null),
    boardItem(5, "Ready"),
  ];
  const { writes, run } = fakeGitHub({ items, blockers: { 2: ["closed"], 3: ["open"], 5: ["closed", "open"] } });
  await run();
  const expected = [["item-2", "ready-id"], ["item-4", "ready-id"], ["item-5", "blocked-id"]];
  assert.deepEqual(writes, expected);
  assert.equal((await run()).written, 0);
  assert.deepEqual(writes, expected);
});

test("a dry run reports the changes and writes nothing", async () => {
  const { writes, run } = fakeGitHub({ items: [boardItem(1, "Blocked")] });
  const { changes } = await run({ dryRun: true });
  assert.deepEqual(changes.map(({ number, to }) => [number, to]), [[1, "Ready"]]);
  assert.deepEqual(writes, []);
});

test("an issue moved while the run is in progress is left alone", async () => {
  const { writes, run } = fakeGitHub({
    items: [boardItem(1, "Blocked")],
    beforeWrite: (items) => {
      items[0].fieldValueByName = { name: "In Progress" };
    },
  });
  await run();
  assert.deepEqual(writes, []);
});

test("API errors stop the run", async () => {
  const run = (response) => syncBoard({ token: "token", log: () => {}, fetch: async () => response });
  await assert.rejects(run(new Response("no", { status: 403 })), /403 no/);
  await assert.rejects(run(Response.json({ data: null, errors: [{ message: "bad" }] })), /GraphQL: bad/);
  await assert.rejects(run(Response.json({ data: { node: null } })), /cannot read it/);
});
