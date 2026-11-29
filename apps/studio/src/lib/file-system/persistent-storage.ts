/**
 * Projects live only in this origin's IndexedDB. Unless the origin is marked persistent,
 * that storage is "best effort": the browser may clear it on its own when the disk runs
 * low. Asking for persistence closes that gap. Chrome and Edge decide silently, Firefox
 * asks the user once, so the request waits for the first file write: the moment there is
 * something worth keeping, rather than on a first visit.
 */

import type { ContentStore } from "./content-store";

/** The slice of `navigator.storage` this needs. */
export interface PersistenceManager {
  persisted(): Promise<boolean>;
  persist(): Promise<boolean>;
}

/** True when the origin's storage is (now) persistent; false when refused or unsupported. */
export async function requestPersistentStorage(
  storage: PersistenceManager | undefined = globalThis.navigator?.storage,
): Promise<boolean> {
  if (typeof storage?.persisted !== "function" || typeof storage.persist !== "function") return false;
  try {
    return (await storage.persisted()) || (await storage.persist());
  } catch {
    return false;
  }
}

/** A content store that asks for persistent storage once, on its first write. */
export class PersistingContentStore implements ContentStore {
  private asked = false;

  constructor(
    private readonly inner: ContentStore,
    private readonly request: () => Promise<boolean> = requestPersistentStorage,
  ) {}

  get<T>(fileId: string): Promise<T | undefined> {
    return this.inner.get<T>(fileId);
  }

  put<T>(fileId: string, content: T): Promise<void> {
    if (!this.asked) {
      this.asked = true;
      // Fire and forget: a pending prompt or a refusal must never hold up or fail a save.
      this.request().catch(() => {});
    }
    return this.inner.put(fileId, content);
  }

  delete(fileId: string): Promise<void> {
    return this.inner.delete(fileId);
  }
}
