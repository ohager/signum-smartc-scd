import { describe, it, expect, beforeEach } from "bun:test";
import { FileSystem } from "./file-system";
import type { ContentStore, MetadataStorage } from "./content-store";

/**
 * The mutating half of the file system: adding, saving, renaming, moving and
 * deleting. `file-system.test.ts` covers the read side against a seeded
 * workspace and must keep using the singleton; these tests build a fresh
 * instance per test over in-memory stores, which is what the constructor's
 * two collaborators are for.
 */

class MemoryStorage implements MetadataStorage {
  private readonly entries = new Map<string, string>();
  private readonly watchers = new Map<string, ((raw: string) => void)[]>();

  getItem(key: string) {
    return this.entries.get(key) ?? null;
  }
  setItem(key: string, value: string) {
    this.entries.set(key, value);
  }
  watch(key: string, onChange: (raw: string) => void) {
    const forKey = this.watchers.get(key) ?? [];
    forKey.push(onChange);
    this.watchers.set(key, forKey);
    return () => {
      this.watchers.set(
        key,
        (this.watchers.get(key) ?? []).filter((w) => w !== onChange),
      );
    };
  }
  /** What another tab writing this key looks like from here. */
  writeFromAnotherTab(key: string, value: string) {
    this.entries.set(key, value);
    for (const w of this.watchers.get(key) ?? []) w(value);
  }
}

class MemoryContent implements ContentStore {
  readonly entries = new Map<string, unknown>();
  async get<T>(fileId: string) {
    return this.entries.get(fileId) as T | undefined;
  }
  async put<T>(fileId: string, content: T) {
    this.entries.set(fileId, content);
  }
  async delete(fileId: string) {
    this.entries.delete(fileId);
  }
}

let fs: FileSystem;
let content: MemoryContent;
let storage: MemoryStorage;

beforeEach(() => {
  content = new MemoryContent();
  storage = new MemoryStorage();
  fs = new FileSystem(storage, content);
});

/** The workspace as it would be found after a reload. */
const persisted = () => JSON.parse(storage.getItem("scd:fs-metadata")!);

/** Runs a case whose whole point is that the file system logs and carries on. */
function quietly<T>(fn: () => T): T {
  const real = console.error;
  console.error = () => {};
  try {
    return fn();
  } finally {
    console.error = real;
  }
}

describe("moveFile", () => {
  it("updates the file's folderId, not only the folder listings", async () => {
    const from = await fs.createFolder(fs.rootFolderId, "from");
    const to = await fs.createFolder(fs.rootFolderId, "to");
    const fileId = await fs.addFile(from, "counter.smart.c", "smartc", "code");

    await fs.moveFile(fileId, to);

    expect(fs.getFileMetadata(fileId)!.folderId).toBe(to);
    expect(fs.getFolderIdOfFile(fileId)).toBe(to);
  });

  it("rewrites the path to sit under the target folder", async () => {
    const from = await fs.createFolder(fs.rootFolderId, "from");
    const to = await fs.createFolder(fs.rootFolderId, "to");
    const fileId = await fs.addFile(from, "counter.smart.c", "smartc", "code");

    await fs.moveFile(fileId, to);

    expect(fs.getFileMetadata(fileId)!.path).toBe("/to/counter.smart.c");
  });
});

describe("renameFile", () => {
  it("keeps folderId pointing at the owning folder", async () => {
    const folder = await fs.createFolder(fs.rootFolderId, "project");
    const fileId = await fs.addFile(folder, "old.smart.c", "smartc", "code");

    await fs.renameFile(fileId, "new.smart.c");

    const meta = fs.getFileMetadata(fileId)!;
    expect(meta.folderId).toBe(folder);
    expect(meta.path).toBe("/project/new.smart.c");
  });
});

describe("consistency between metadata and content", () => {
  it("does not register a file whose content could not be stored", async () => {
    const folder = await fs.createFolder(fs.rootFolderId, "project");
    content.put = async () => {
      throw new Error("QuotaExceededError");
    };

    await fs.addFile(folder, "counter.smart.c", "smartc", "code").catch(() => {});

    // A listed file with no content reads back as undefined, which every
    // editor then hands to Monaco as its value.
    expect(fs.listFolderContents(folder).files).toEqual([]);
  });

  it("has already persisted the deletion when it announces one", async () => {
    const folder = await fs.createFolder(fs.rootFolderId, "project");
    const fileId = await fs.addFile(folder, "counter.smart.c", "smartc", "code");

    let storedWhenAnnounced: string[] = [];
    fs.addEventListener("file:deleted", () => {
      storedWhenAnnounced = persisted().folderContents[folder].files;
    });

    await fs.deleteFile(fileId);

    expect(storedWhenAnnounced).toEqual([]);
  });
  it("announces a folder's files as deleted only once the workspace is written", async () => {
    const folder = await fs.createFolder(fs.rootFolderId, "project");
    await fs.addFile(folder, "counter.smart.c", "smartc", "code");

    let storedWhenAnnounced: Record<string, unknown> = {};
    fs.addEventListener("file:deleted", () => {
      storedWhenAnnounced = persisted().files;
    });

    await fs.deleteFolder(folder);

    expect(storedWhenAnnounced).toEqual({});
  });

  it("forgets a deleted project's verdicts only once the tree no longer lists it", async () => {
    const folder = await fs.createFolder(fs.rootFolderId, "project");
    fs.status.recordCompile(folder, { sourceModified: 1, errorCount: 0 });

    // The rail walks the whole tree on this event to find its project.
    let failure: unknown = null;
    fs.addEventListener("status:updated", () => {
      try {
        for (const f of fs.listFolderContents().folders) fs.listFolderContents(f.id);
      } catch (error) {
        failure = error;
      }
    });

    await fs.deleteFolder(folder);

    expect(failure).toBeNull();
  });
});

describe("another tab writing the workspace", () => {
  it("adopts the projects that tab created", async () => {
    // Both tabs hold the whole blob in memory and write all of it back, so
    // ignoring the other one means overwriting its work at the next save.
    const theirs = JSON.parse(storage.getItem("scd:fs-metadata")!);
    const root = fs.rootFolderId;
    theirs.folders.other = {
      id: "other",
      name: "made-elsewhere",
      path: "/made-elsewhere",
      createdAt: 0,
      lastModified: 0,
    };
    theirs.folderContents.other = { files: [], folders: [] };
    theirs.folderContents[root].folders.push("other");

    storage.writeFromAnotherTab("scd:fs-metadata", JSON.stringify(theirs));

    expect(fs.listFolderContents().folders.map((f) => f.metadata.name)).toEqual([
      "made-elsewhere",
    ]);
  });

  it("tells the app to redraw", async () => {
    let announced = 0;
    fs.addEventListener("fs:reloaded", () => {
      announced++;
    });

    storage.writeFromAnotherTab("scd:fs-metadata", storage.getItem("scd:fs-metadata")!);

    expect(announced).toBe(1);
  });

  it("ignores a blob it cannot read rather than dropping the workspace", async () => {
    const folder = await fs.createFolder(fs.rootFolderId, "mine");

    quietly(() => storage.writeFromAnotherTab("scd:fs-metadata", "{ not json"));

    expect(fs.getFolder(folder).name).toBe("mine");
  });
});

describe("name collisions", () => {
  it("refuses to add a second file with the same name to a folder", async () => {
    const folder = await fs.createFolder(fs.rootFolderId, "project");
    await fs.addFile(folder, "counter.smart.c", "smartc", "first");

    expect(fs.addFile(folder, "counter.smart.c", "smartc", "second")).rejects.toThrow(
      "A file named counter.smart.c already exists in this folder",
    );
  });

  it("refuses to rename a file onto a sibling's name", async () => {
    const folder = await fs.createFolder(fs.rootFolderId, "project");
    await fs.addFile(folder, "taken.smart.c", "smartc", "first");
    const fileId = await fs.addFile(folder, "mine.smart.c", "smartc", "second");

    expect(fs.renameFile(fileId, "taken.smart.c")).rejects.toThrow(
      "A file named taken.smart.c already exists in this folder",
    );
  });

  it("allows renaming a file to the name it already has", async () => {
    const folder = await fs.createFolder(fs.rootFolderId, "project");
    const fileId = await fs.addFile(folder, "same.smart.c", "smartc", "code");

    await fs.renameFile(fileId, "same.smart.c");

    expect(fs.getFileMetadata(fileId)!.name).toBe("same.smart.c");
  });

  it("refuses to move a file into a folder that already has that name", async () => {
    const from = await fs.createFolder(fs.rootFolderId, "from");
    const to = await fs.createFolder(fs.rootFolderId, "to");
    await fs.addFile(to, "counter.smart.c", "smartc", "theirs");
    const fileId = await fs.addFile(from, "counter.smart.c", "smartc", "mine");

    expect(fs.moveFile(fileId, to)).rejects.toThrow(
      "A file named counter.smart.c already exists in this folder",
    );
  });

  it("leaves a rejected move entirely untouched", async () => {
    const from = await fs.createFolder(fs.rootFolderId, "from");
    const to = await fs.createFolder(fs.rootFolderId, "to");
    await fs.addFile(to, "counter.smart.c", "smartc", "theirs");
    const fileId = await fs.addFile(from, "counter.smart.c", "smartc", "mine");

    await fs.moveFile(fileId, to).catch(() => {});

    expect(fs.getFolderIdOfFile(fileId)).toBe(from);
    expect(fs.getFileMetadata(fileId)!.path).toBe("/from/counter.smart.c");
  });

  it("refuses to create a second folder with the same name in one parent", async () => {
    const parent = await fs.createFolder(fs.rootFolderId, "project");
    await fs.createFolder(parent, "tests");

    expect(fs.createFolder(parent, "tests")).rejects.toThrow(
      "A folder named tests already exists here",
    );
  });
});

describe("createFolder", () => {
  it("creates the folder inside the folder it is given, not the first one sharing its path", async () => {
    // Sibling names are unique now, but workspaces written before that guard
    // can still hold two projects called the same — and then their paths are
    // identical, so a path cannot identify a parent.
    const storage = new MemoryStorage();
    storage.setItem(
      "scd:fs-metadata",
      JSON.stringify({
        files: {},
        folders: {
          root: { id: "root", name: "@@Root", path: "/", createdAt: 0, lastModified: 0 },
          a: { id: "a", name: "demo", path: "/demo", createdAt: 0, lastModified: 0 },
          b: { id: "b", name: "demo", path: "/demo", createdAt: 0, lastModified: 0 },
        },
        folderContents: {
          root: { files: [], folders: ["a", "b"] },
          a: { files: [], folders: [] },
          b: { files: [], folders: [] },
        },
        rootFolder: "root",
        recentFiles: [],
      }),
    );
    const loaded = new FileSystem(storage, new MemoryContent());

    const child = await loaded.createFolder("b", "tests");

    expect(loaded.listFolderContents("b").folders.map((f) => f.id)).toEqual([child]);
    expect(loaded.listFolderContents("a").folders).toEqual([]);
  });

  it("builds the child path from the parent it was given", async () => {
    const parent = await fs.createFolder(fs.rootFolderId, "demo");

    const child = await fs.createFolder(parent, "tests");

    expect(fs.getFolder(child).path).toBe("/demo/tests");
  });

  it("rejects an unknown parent", async () => {
    expect(fs.createFolder("nope", "tests")).rejects.toThrow("Parent folder not found: nope");
  });
});

describe("hydration", () => {
  it("starts a usable workspace when the stored metadata is not readable", () => {
    const storage = new MemoryStorage();
    storage.setItem("scd:fs-metadata", "{ this is not json");

    const loaded = quietly(() => new FileSystem(storage, new MemoryContent()));

    expect(loaded.rootFolderId).not.toBe("");
    expect(loaded.listFolderContents().folders).toEqual([]);
  });

  it("keeps the unreadable blob aside instead of overwriting it", () => {
    const storage = new MemoryStorage();
    storage.setItem("scd:fs-metadata", "{ this is not json");

    quietly(() => new FileSystem(storage, new MemoryContent()));

    expect(storage.getItem("scd:fs-metadata-unreadable")).toBe("{ this is not json");
  });

  it("repairs a folderId that an earlier move left pointing at the old folder", () => {
    // Exactly what shipped moves wrote: the listings moved, the file's own
    // folderId did not. Reading such a blob must not carry the lie forward.
    const storage = new MemoryStorage();
    storage.setItem(
      "scd:fs-metadata",
      JSON.stringify({
        files: {
          f1: {
            id: "f1",
            folderId: "from",
            name: "counter.smart.c",
            path: "/to/counter.smart.c",
            type: "smartc",
            lastModified: 0,
          },
        },
        folders: {
          root: { id: "root", name: "@@Root", path: "/", createdAt: 0, lastModified: 0 },
          from: { id: "from", name: "from", path: "/from", createdAt: 0, lastModified: 0 },
          to: { id: "to", name: "to", path: "/to", createdAt: 0, lastModified: 0 },
        },
        folderContents: {
          root: { files: [], folders: ["from", "to"] },
          from: { files: [], folders: [] },
          to: { files: ["f1"], folders: [] },
        },
        rootFolder: "root",
        recentFiles: [],
      }),
    );

    const loaded = new FileSystem(storage, new MemoryContent());

    expect(loaded.getFileMetadata("f1")!.folderId).toBe("to");
  });
});

describe("moveFolder", () => {
  async function tree() {
    const p = await fs.createFolder(fs.rootFolderId, "p");
    const a = await fs.createFolder(p, "a");
    const b = await fs.createFolder(a, "b");
    const c = await fs.createFolder(p, "c");
    const x = await fs.addFile(a, "x.ts", "ts", "x");
    const y = await fs.addFile(b, "y.ts", "ts", "y");
    return { p, a, b, c, x, y };
  }

  it("moves the folder with its files and subfolders, keeping their ids", async () => {
    const { p, a, c, x, y } = await tree();
    await fs.moveFolder(a, c);
    expect(fs.getFileIdByPath("/p/c/a/x.ts")).toBe(x);
    expect(fs.getFileIdByPath("/p/c/a/b/y.ts")).toBe(y);
    expect(fs.getFolder(a).path).toBe("/p/c/a");
    expect(fs.listFolderContents(p).folders.map((f) => f.metadata.name)).toEqual(["c"]);
    expect(fs.listFolderContents(c).folders.map((f) => f.metadata.name)).toEqual(["a"]);
  });

  it("refuses to move a folder into itself or below itself", async () => {
    const { a, b } = await tree();
    await expect(fs.moveFolder(a, a)).rejects.toThrow();
    await expect(fs.moveFolder(a, b)).rejects.toThrow();
  });

  it("refuses to move the root folder", async () => {
    const { c } = await tree();
    await expect(fs.moveFolder(fs.rootFolderId, c)).rejects.toThrow();
  });

  it("refuses a name clash in the target", async () => {
    const { a, c } = await tree();
    await fs.createFolder(c, "a");
    await expect(fs.moveFolder(a, c)).rejects.toThrow();
  });

  it("emits folder:moved once with the target as relatedId", async () => {
    const { a, c } = await tree();
    const seen: { id: string; relatedId?: string }[] = [];
    fs.addEventListener("folder:moved", (e) => seen.push((e as CustomEvent).detail));
    await fs.moveFolder(a, c);
    expect(seen.map((d) => [d.id, d.relatedId])).toEqual([[a, c]]);
  });

  it("only rewrites the leading part of paths that repeat the folder name", async () => {
    const p = await fs.createFolder(fs.rootFolderId, "p");
    const a = await fs.createFolder(p, "a");
    const inner = await fs.createFolder(a, "p");
    const z = await fs.addFile(inner, "z.ts", "ts", "z");
    const t = await fs.createFolder(p, "t");
    await fs.moveFolder(a, t);
    expect(fs.getFileIdByPath("/p/t/a/p/z.ts")).toBe(z);
  });
});
