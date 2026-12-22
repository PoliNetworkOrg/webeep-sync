import assert from "node:assert/strict";
import { test } from "node:test";
import type { Item, WebeepCore } from "./core.ts";
import { createMockCore } from "./mock.ts";

const FAST = { latencyMs: 0, downloadMs: 20 };

async function named(core: WebeepCore, name: string): Promise<Item> {
  const item = (await core.search(name)).find((found) => found.name === name);
  assert.ok(item, `no item called ${name}`);
  return item;
}

/** Resolves once the item satisfies the condition, looking again at every change. */
async function until(core: WebeepCore, name: string, condition: (item: Item) => boolean): Promise<Item> {
  for (;;) {
    let stop = () => {};
    const changed = new Promise<void>((resolve) => {
      stop = core.subscribe(() => resolve());
    });
    const item = await named(core, name);
    if (condition(item)) {
      stop();
      return item;
    }
    await changed;
    stop();
  }
}

test("starts with files in every state", async () => {
  const core = createMockCore({ latencyMs: 0, downloadMs: 200 });
  const all = await core.search(".");
  const has = (condition: (item: Item) => boolean) => assert.ok(all.some(condition), condition.toString());
  has((item) => item.local === "none" && item.kept === "no" && item.transfer === null);
  has((item) => item.local === "complete" && item.kept === "no");
  has((item) => item.local === "complete" && item.kept === "inherited");
  has((item) => item.transfer?.state === "queued");
  has((item) => item.transfer?.state === "running");
  has((item) => item.transfer?.state === "failed");
  assert.equal((await named(core, "Cartografia lunare")).kept, "self");
  assert.equal((await named(core, "Lezioni")).local, "partial");
});

test("has an empty course and a folder with 2,000 files", async () => {
  const core = createMockCore(FAST);
  assert.deepEqual(await core.children((await named(core, "Corso senza materiali")).id), []);
  assert.equal((await core.children((await named(core, "Duemila documenti")).id)).length, 2000);
});

test("downloads a file with progress", async () => {
  const core = createMockCore(FAST);
  const { id, size } = await named(core, "Lancio di prova.mp4");
  assert.equal(await core.localPath(id), null);
  await core.download(id);
  const running = await until(core, "Lancio di prova.mp4", ({ transfer }) => transfer?.state === "running");
  assert.ok(running.transfer?.state === "running" && running.transfer.total === size);
  await until(core, "Lancio di prova.mp4", ({ local }) => local === "complete");
  assert.match((await core.localPath(id)) ?? "", /Teoria dei paracadute\/Lancio di prova\.mp4$/);
});

test("cancels a running download and lets it start again", async () => {
  const core = createMockCore({ latencyMs: 0, downloadMs: 100 });
  const { id } = await named(core, "02 Mari.pdf");
  await until(core, "02 Mari.pdf", ({ transfer }) => transfer?.state === "running");
  await core.cancel(id);
  const cancelled = await named(core, "02 Mari.pdf");
  assert.deepEqual([cancelled.transfer, cancelled.local], [null, "none"]);
  await core.download(id);
  await until(core, "02 Mari.pdf", ({ local }) => local === "complete");
});

test("keeping a folder downloads its files, and stopping leaves them on the device", async () => {
  const core = createMockCore(FAST);
  const { id } = await named(core, "Teoria dei paracadute");
  await core.setKept(id, true);
  assert.equal((await named(core, "Lancio di prova.mp4")).kept, "inherited");
  await until(core, "Pagina collegata.html", ({ local }) => local === "complete");
  await core.setKept(id, false);
  const file = await named(core, "Pagina collegata.html");
  assert.deepEqual([file.kept, file.local], ["no", "complete"]);
  await core.removeLocal(id);
  assert.equal((await named(core, "Pagina collegata.html")).local, "none");
  assert.equal((await named(core, "Esercizi 1.pdf")).local, "complete", "still kept by its own folder");
});

test("fails on request, and recovers", async () => {
  const core = createMockCore(FAST);
  core.setFailure("offline");
  await assert.rejects(core.refresh(), { code: "offline" });
  await core.download((await named(core, "Lancio di prova.mp4")).id);
  const failed = await until(core, "Lancio di prova.mp4", ({ transfer }) => transfer?.state === "failed");
  assert.ok(failed.transfer?.state === "failed" && failed.transfer.error.code === "offline");
  core.setFailure(null);
  await core.refresh();
  await assert.rejects(core.children("nothing"), { code: "not-found" });
});

test("tells listeners about the item and its parents, until they stop listening", async () => {
  const core = createMockCore({ latencyMs: 0, downloadMs: 100 });
  const lessons = await named(core, "Lezioni");
  const file = await named(core, "02 Mari.pdf");
  const seen: string[][] = [];
  const stop = core.subscribe(({ ids }) => seen.push(ids));
  await core.cancel(file.id);
  assert.ok(seen.some((ids) => ids.includes(file.id) && ids.includes(lessons.id)));
  stop();
  const count = seen.length;
  await core.setKept(file.id, true);
  assert.equal(seen.length, count);
});
