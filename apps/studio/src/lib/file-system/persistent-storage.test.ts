import { describe, expect, it } from "bun:test";
import type { ContentStore } from "./content-store";
import { PersistingContentStore, requestPersistentStorage, type PersistenceManager } from "./persistent-storage";

function manager(persisted: boolean, grants = true) {
  const calls: string[] = [];
  const m: PersistenceManager = {
    persisted: async () => (calls.push("persisted"), persisted),
    persist: async () => (calls.push("persist"), grants),
  };
  return { m, calls };
}

describe("requestPersistentStorage", () => {
  it("asks only when the origin is not persistent yet", async () => {
    const already = manager(true);
    expect(await requestPersistentStorage(already.m)).toBe(true);
    expect(already.calls).toEqual(["persisted"]);

    const fresh = manager(false, true);
    expect(await requestPersistentStorage(fresh.m)).toBe(true);
    expect(fresh.calls).toEqual(["persisted", "persist"]);
  });

  it("reports a refusal, a missing API or a throwing browser as false", async () => {
    expect(await requestPersistentStorage(manager(false, false).m)).toBe(false);
    expect(await requestPersistentStorage(undefined)).toBe(false);
    expect(await requestPersistentStorage({} as PersistenceManager)).toBe(false);
    const broken: PersistenceManager = {
      persisted: async () => {
        throw new Error("SecurityError");
      },
      persist: async () => true,
    };
    expect(await requestPersistentStorage(broken)).toBe(false);
  });
});

class MemoryContent implements ContentStore {
  readonly data = new Map<string, unknown>();
  async get<T>(id: string) {
    return this.data.get(id) as T | undefined;
  }
  async put<T>(id: string, content: T) {
    this.data.set(id, content);
  }
  async delete(id: string) {
    this.data.delete(id);
  }
}

describe("PersistingContentStore", () => {
  it("asks for persistent storage once, on the first write, and passes everything through", async () => {
    const inner = new MemoryContent();
    let asked = 0;
    const store = new PersistingContentStore(inner, async () => (asked++, true));

    expect(await store.get("a")).toBeUndefined();
    await store.delete("a");
    expect(asked).toBe(0);

    await store.put("a", "one");
    await store.put("b", "two");
    expect(asked).toBe(1);
    expect(await store.get("a")).toBe("one");
    await store.delete("a");
    expect(inner.data.has("a")).toBe(false);
  });

  it("never lets the request delay or fail a write", async () => {
    const store = new PersistingContentStore(new MemoryContent(), () => new Promise<boolean>(() => {}));
    await store.put("a", 1); // would hang if the write awaited the request
    const failing = new PersistingContentStore(new MemoryContent(), async () => {
      throw new Error("nope");
    });
    await failing.put("a", 1);
    expect(await failing.get("a")).toBe(1);
  });
});
