// The contract between the UI and the core. A draft: what is still open is in docs/architecture/core-interface.md.

/** Opaque, and stable when the item is renamed. */
export type ItemId = string;

export interface Item {
  id: ItemId;
  /** `null` for a course. */
  parentId: ItemId | null;
  kind: "course" | "folder" | "file";
  name: string;
  /** In bytes. `null` when unknown, and for courses and folders. */
  size: number | null;
  /** Unix milliseconds. `null` when unknown. */
  modifiedAt: number | null;
  /** What is on this device. Only courses and folders can be `partial`. */
  local: "none" | "partial" | "complete";
  /** Whether the user asked to keep it synced, on the item itself or on a parent. */
  kept: "no" | "self" | "inherited";
  transfer: Transfer | null;
}

export type Transfer =
  | { state: "queued" }
  | { state: "running"; received: number; total: number | null }
  | { state: "failed"; error: CoreError };

export interface CoreError {
  code: "signed-out" | "offline" | "webeep-unavailable" | "not-found" | "storage-full" | "unknown";
  /** For logs. The UI translates the code. */
  message: string;
}

/** Every method can reject with a `CoreError`. */
export interface WebeepCore {
  courses(): Promise<Item[]>;
  children(id: ItemId): Promise<Item[]>;
  search(text: string): Promise<Item[]>;
  refresh(id?: ItemId): Promise<void>;

  /** Resolves when the download is queued, not when it ends. */
  download(id: ItemId): Promise<void>;
  cancel(id: ItemId): Promise<void>;
  removeLocal(id: ItemId): Promise<void>;
  setKept(id: ItemId, kept: boolean): Promise<void>;
  localPath(id: ItemId): Promise<string | null>;

  /** Calls the listener with the items that changed. Returns the function that stops it. */
  subscribe(listener: (change: { ids: ItemId[] }) => void): () => void;
}
