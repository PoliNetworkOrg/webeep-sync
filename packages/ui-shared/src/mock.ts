import type { CoreError, Item, ItemId, Transfer, WebeepCore } from "./core.ts";
import { MOCK_COURSES, type MockNode } from "./mock-data.ts";

export interface MockOptions {
  /** How long every call takes. */
  latencyMs?: number;
  /** How long each file takes to download. They download one at a time. */
  downloadMs?: number;
}

export interface MockCore extends WebeepCore {
  /** Makes `refresh` and downloads fail with this error, until called with `null`. */
  setFailure(code: CoreError["code"] | null): void;
}

interface Entry {
  id: ItemId;
  node: MockNode;
  parent: Entry | null;
  children: Entry[];
  local: boolean;
  kept: boolean;
  transfer: Transfer | null;
}

const DOWNLOAD_STEPS = 20;
const UNKNOWN_SIZE = 1024 * 1024;
const MODIFIED_AT = Date.UTC(2026, 8, 14, 8);

const coreError = (code: CoreError["code"]): Error & CoreError =>
  Object.assign(new Error(`Mock failure: ${code}`), { code });

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/**
 * A core with invented courses, kept in memory. It starts with files in every state: online only, downloaded, kept
 * synced, waiting, downloading and failed.
 *
 * Reads answer from memory even when offline. That and what happens to kept files on `removeLocal` are guesses, until
 * the questions in docs/architecture/core-interface.md are settled.
 */
export function createMockCore({ latencyMs = 300, downloadMs = 3000 }: MockOptions = {}): MockCore {
  const entries = new Map<ItemId, Entry>();
  const listeners = new Set<(change: { ids: ItemId[] }) => void>();
  const queue: Entry[] = [];
  let downloading = false;
  let failure: CoreError["code"] | null = null;

  function add(node: MockNode, parent: Entry | null): Entry {
    const entry: Entry = {
      id: `mock-${entries.size + 1}`,
      node,
      parent,
      children: [],
      local: node.local ?? false,
      kept: node.kept ?? false,
      transfer: node.broken ? { state: "failed", error: coreError("not-found") } : null,
    };
    entries.set(entry.id, entry);
    entry.children = (node.children ?? []).map((child) => add(child, entry));
    return entry;
  }

  function find(id: ItemId): Entry {
    const entry = entries.get(id);
    if (!entry) throw coreError("not-found");
    return entry;
  }

  const isFile = (entry: Entry) => entry.node.children === undefined;
  const withDescendants = (entry: Entry): Entry[] => [entry, ...entry.children.flatMap(withDescendants)];
  const filesIn = (entry: Entry) => withDescendants(entry).filter(isFile);
  const ancestors = (entry: Entry): Entry[] => (entry.parent ? [entry.parent, ...ancestors(entry.parent)] : []);

  function localState(entry: Entry): Item["local"] {
    const files = filesIn(entry);
    const present = files.filter((file) => file.local).length;
    if (present === 0) return "none";
    return present === files.length ? "complete" : "partial";
  }

  function keptState(entry: Entry): Item["kept"] {
    if (entry.kept) return "self";
    return ancestors(entry).some((ancestor) => ancestor.kept) ? "inherited" : "no";
  }

  function toItem(entry: Entry): Item {
    return {
      id: entry.id,
      parentId: entry.parent?.id ?? null,
      kind: isFile(entry) ? "file" : entry.parent ? "folder" : "course",
      name: entry.node.name,
      size: entry.node.size ?? null,
      modifiedAt: isFile(entry) ? MODIFIED_AT : null,
      local: localState(entry),
      kept: keptState(entry),
      transfer: entry.transfer,
    };
  }

  /** Parents are included, because their `local` depends on what they contain. */
  function notify(changed: Entry[]) {
    if (changed.length === 0) return;
    const ids = [...new Set(changed.flatMap((entry) => [entry, ...ancestors(entry)]).map(({ id }) => id))];
    for (const listener of [...listeners]) listener({ ids });
  }

  function enqueue(files: Entry[]) {
    const added = files.filter(
      ({ local, transfer }) => !local && transfer?.state !== "queued" && transfer?.state !== "running",
    );
    for (const file of added) file.transfer = { state: "queued" };
    queue.push(...added);
    notify(added);
    void runQueue();
  }

  async function runQueue() {
    if (downloading) return;
    downloading = true;
    for (let file = queue.shift(); file; file = queue.shift()) await downloadFile(file);
    downloading = false;
  }

  async function downloadFile(file: Entry) {
    const total = file.node.size ?? null;
    for (let step = 0; step < DOWNLOAD_STEPS; step++) {
      const current: Transfer = {
        state: "running",
        received: Math.floor(((total ?? UNKNOWN_SIZE) * step) / DOWNLOAD_STEPS),
        total,
      };
      file.transfer = current;
      notify([file]);
      await wait(downloadMs / DOWNLOAD_STEPS);
      // Cancelled while waiting, and maybe queued again.
      if (file.transfer !== current) return;
      const error = failure ?? (file.node.broken ? "not-found" : null);
      if (error) {
        file.transfer = { state: "failed", error: coreError(error) };
        notify([file]);
        return;
      }
    }
    file.transfer = null;
    file.local = true;
    notify([file]);
  }

  const courses = MOCK_COURSES.map((course) => add(course, null));
  enqueue([...entries.values()].filter((entry) => isFile(entry) && keptState(entry) !== "no"));

  return {
    async courses() {
      await wait(latencyMs);
      return courses.map(toItem);
    },

    async children(id) {
      await wait(latencyMs);
      return find(id).children.map(toItem);
    },

    async search(text) {
      await wait(latencyMs);
      const wanted = text.trim().toLowerCase();
      if (!wanted) return [];
      return [...entries.values()].filter(({ node }) => node.name.toLowerCase().includes(wanted)).map(toItem);
    },

    async refresh(id) {
      await wait(latencyMs);
      if (id !== undefined) find(id);
      if (failure) throw coreError(failure);
    },

    async download(id) {
      await wait(latencyMs);
      enqueue(filesIn(find(id)));
    },

    async cancel(id) {
      await wait(latencyMs);
      const active = filesIn(find(id)).filter(
        ({ transfer }) => transfer?.state === "queued" || transfer?.state === "running",
      );
      for (const file of active) {
        file.transfer = null;
        const position = queue.indexOf(file);
        if (position >= 0) queue.splice(position, 1);
      }
      notify(active);
    },

    async removeLocal(id) {
      await wait(latencyMs);
      const removed = filesIn(find(id)).filter((file) => file.local && keptState(file) === "no");
      for (const file of removed) file.local = false;
      notify(removed);
    },

    async setKept(id, kept) {
      await wait(latencyMs);
      const entry = find(id);
      if (entry.kept === kept) return;
      entry.kept = kept;
      notify(withDescendants(entry));
      if (kept) enqueue(filesIn(entry));
    },

    async localPath(id) {
      await wait(latencyMs);
      const entry = find(id);
      if (localState(entry) === "none") return null;
      const names = [entry, ...ancestors(entry)].map(({ node }) => node.name).reverse();
      return ["/mock/WeBeep Sync", ...names].join("/");
    },

    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },

    setFailure(code) {
      failure = code;
    },
  };
}
