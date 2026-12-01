import { describe, expect, it } from "bun:test";
import { ensureModel, guardModelVersions, planModelSync } from "./model-sync";

const f = (path: string, lastModified = 1) => ({ path, lastModified });
const none = { create: [], update: [], dispose: [] };

describe("planModelSync", () => {
  it("creates every .ts file except the open one", () =>
    expect(planModelSync(new Map(), [f("/p/a.test.ts"), f("/p/lib.ts"), f("/p/c.smart.c"), f("/p/ctx.ts")], "/p/a.test.ts")).toEqual({
      create: ["/p/lib.ts", "/p/ctx.ts"],
      update: [],
      dispose: [],
    }));

  it("updates a model whose file changed", () =>
    expect(planModelSync(new Map([["/p/lib.ts", 1]]), [f("/p/lib.ts", 2)], "/p/a.test.ts")).toEqual({
      create: [],
      update: ["/p/lib.ts"],
      dispose: [],
    }));

  it("leaves unchanged models alone", () =>
    expect(planModelSync(new Map([["/p/lib.ts", 1]]), [f("/p/lib.ts", 1)], "/p/a.test.ts")).toEqual(none));

  it("rename moves the model", () =>
    expect(planModelSync(new Map([["/p/lib.ts", 1]]), [f("/p/tests/lib.ts")], "/p/a.test.ts")).toEqual({
      create: ["/p/tests/lib.ts"],
      update: [],
      dispose: ["/p/lib.ts"],
    }));

  it("disposes models of deleted files", () =>
    expect(planModelSync(new Map([["/p/lib.ts", 1]]), [], "/p/a.test.ts")).toEqual({ create: [], update: [], dispose: ["/p/lib.ts"] }));

  it("never plans the open file", () => expect(planModelSync(new Map(), [f("/p/a.test.ts", 5)], "/p/a.test.ts")).toEqual(none));
});

/* A stand-in for monaco.editor: models by URI string, disposal removes them, as in Monaco. */
function fakeEditor() {
  const models = new Map<string, { value: string; sets: number; getValue(): string; setValue(v: string): void; dispose(): void }>();
  return {
    models,
    getModel: (uri: { toString(): string }) => models.get(uri.toString()) ?? null,
    createModel: (value: string, _lang: string, uri: { toString(): string }) => {
      const model = {
        value,
        sets: 0,
        getValue: () => model.value,
        setValue: (v: string) => {
          model.value = v;
          model.sets++;
        },
        dispose: () => models.delete(uri.toString()),
      };
      models.set(uri.toString(), model);
      return model;
    },
  };
}
const uri = { toString: () => "file:///p/lib.ts" };

describe("ensureModel", () => {
  it("creates a missing model", () => {
    const editor = fakeEditor();
    ensureModel(editor as never, uri as never, "a");
    expect(editor.models.get(uri.toString())?.value).toBe("a");
  });

  it("brings back a model disposed since it was created (an editor closed mid-run)", () => {
    const editor = fakeEditor();
    ensureModel(editor as never, uri as never, "a");
    editor.models.get(uri.toString())!.dispose();
    ensureModel(editor as never, uri as never, "a");
    expect(editor.models.get(uri.toString())?.value).toBe("a");
  });

  it("updates changed text and leaves equal text alone", () => {
    const editor = fakeEditor();
    ensureModel(editor as never, uri as never, "a");
    ensureModel(editor as never, uri as never, "a");
    expect(editor.models.get(uri.toString())!.sets).toBe(0);
    ensureModel(editor as never, uri as never, "b");
    expect(editor.models.get(uri.toString())!.value).toBe("b");
  });
});

/*
 * A stand-in for monaco.editor with Monaco's model lifecycle: a new model starts at
 * version 1, every setValue bumps it, and create/dispose fire the global events.
 */
function lifecycleEditor({ internalOverwrite = true } = {}) {
  type M = ReturnType<typeof make>;
  const created: ((m: M) => void)[] = [];
  const disposing: ((m: M) => void)[] = [];
  const models = new Map<string, M>();
  function make(value: string, languageId: string, uri: { toString(): string }) {
    let version = 1;
    const model = {
      uri,
      getLanguageId: () => languageId,
      getVersionId: () => version,
      getValue: () => value,
      setValue: (v: string) => {
        value = v;
        version++;
      },
      dispose: () => {
        for (const l of disposing) l(model);
        models.delete(uri.toString());
      },
      ...(internalOverwrite ? { _overwriteVersionId: (v: number) => void (version = v) } : {}),
    };
    return model;
  }
  return {
    models,
    getModel: (u: { toString(): string }) => models.get(u.toString()) ?? null,
    createModel: (value: string, languageId: string, u: { toString(): string }) => {
      const model = make(value, languageId, u);
      models.set(u.toString(), model);
      for (const l of created) l(model);
      return model;
    },
    onDidCreateModel: (l: (m: M) => void) => (created.push(l), { dispose() {} }),
    onWillDisposeModel: (l: (m: M) => void) => (disposing.push(l), { dispose() {} }),
    listeners: () => created.length + disposing.length,
  };
}

/*
 * #46: TypeScript's language service reuses a cached file whenever its version string is
 * unchanged. A model disposed and recreated with new text starts again at version 1, so
 * the worker kept emitting the old text. The guard keeps versions rising per URI.
 */
describe("guardModelVersions", () => {
  it("starts a recreated model above the version its predecessor ended at", () => {
    const editor = lifecycleEditor();
    guardModelVersions(editor);
    editor.createModel("export const X = 1n;", "typescript", uri).dispose();
    expect(editor.createModel("export const X = 2n;", "typescript", uri).getVersionId()).toBeGreaterThan(1);
  });

  it("stays above a predecessor that was edited many times", () => {
    const editor = lifecycleEditor();
    guardModelVersions(editor);
    const first = editor.createModel("a", "typescript", uri);
    for (let i = 0; i < 40; i++) first.setValue("a" + i);
    first.dispose(); // ended at 41
    expect(editor.createModel("b", "typescript", uri).getVersionId()).toBe(42);
  });

  it("falls back to bumping with setValue when Monaco's internal setter is missing", () => {
    const editor = lifecycleEditor({ internalOverwrite: false });
    guardModelVersions(editor);
    const first = editor.createModel("a", "typescript", uri);
    first.setValue("b");
    first.dispose(); // ended at 2
    const second = editor.createModel("c", "typescript", uri);
    expect(second.getVersionId()).toBe(3);
    expect(second.getValue()).toBe("c");
  });

  it("leaves first-time models and other languages alone", () => {
    const editor = lifecycleEditor();
    guardModelVersions(editor);
    expect(editor.createModel("a", "typescript", uri).getVersionId()).toBe(1);
    const other = { toString: () => "file:///p/c.smart.c" };
    editor.createModel("x", "smartc", other).dispose();
    expect(editor.createModel("y", "smartc", other).getVersionId()).toBe(1);
  });

  it("installs once per editor", () => {
    const editor = lifecycleEditor();
    guardModelVersions(editor);
    guardModelVersions(editor);
    expect(editor.listeners()).toBe(2);
  });
});
