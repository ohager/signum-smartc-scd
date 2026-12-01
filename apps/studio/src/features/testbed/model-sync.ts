import type * as Monaco from "monaco-editor";

export interface SyncPlan {
  create: string[];
  update: string[];
  dispose: string[];
}

/*
 * Which mirrored Monaco models to create, refresh or drop so they match the project's
 * `.ts` files. Diffing the whole project each time covers folder renames and moves, which
 * change the path of every file inside, without a special case per event. The open file
 * is left out: its model belongs to the editor.
 */
export function planModelSync(
  owned: ReadonlyMap<string, number>,
  files: ReadonlyArray<{ path: string; lastModified: number }>,
  openFilePath: string,
): SyncPlan {
  const desired = files.filter((file) => file.path.endsWith(".ts") && file.path !== openFilePath);
  const desiredPaths = new Set(desired.map((file) => file.path));
  const plan: SyncPlan = { create: [], update: [], dispose: [] };
  for (const { path, lastModified } of desired) {
    const loadedAt = owned.get(path);
    if (loadedAt === undefined) plan.create.push(path);
    else if (loadedAt !== lastModified) plan.update.push(path);
  }
  for (const path of owned.keys()) if (!desiredPaths.has(path)) plan.dispose.push(path);
  return plan;
}

/*
 * Get-or-create a TypeScript model with this text. Shared by the model mirror and
 * transpileAll, which calls it again right before each emit: an editor closing mid-run
 * disposes its mirrored models, and the run must not fail with "Could not find source file".
 */
export function ensureModel(editor: Pick<typeof Monaco.editor, "getModel" | "createModel">, uri: Monaco.Uri, text: string): void {
  const existing = editor.getModel(uri);
  if (existing) {
    if (existing.getValue() !== text) existing.setValue(text);
  } else editor.createModel(text, "typescript", uri);
}

type GuardedModel = Pick<Monaco.editor.ITextModel, "uri" | "getLanguageId" | "getVersionId" | "getValue" | "setValue"> & {
  /* Monaco-internal (its undo/redo uses it), hence optional and feature-checked. */
  _overwriteVersionId?: (versionId: number) => void;
};
type ModelEvents = {
  onDidCreateModel(listener: (model: GuardedModel) => void): unknown;
  onWillDisposeModel(listener: (model: GuardedModel) => void): unknown;
};

const guarded = new WeakSet<object>();

/*
 * Keeps a TypeScript model's version rising across dispose and re-create of the same URI.
 *
 * Monaco's TypeScript worker reports `model.version` as the script version, and the
 * language service reuses its cached source file whenever that string is unchanged, never
 * comparing text. A new model starts at version 1, so a model disposed (test editor
 * closed, mirror torn down) and recreated with new text, say after the assistant edited
 * the file, was emitted from the old cache until something bumped its version (#46).
 *
 * Runs on create, before the worker has synced the model. Install once per Monaco, before
 * any TypeScript model is disposed: the test editor's beforeMount and transpileAll.
 */
export function guardModelVersions(editor: ModelEvents): void {
  if (guarded.has(editor)) return;
  guarded.add(editor);

  const retired = new Map<string, number>();
  const isGuarded = (model: GuardedModel) => model.getLanguageId() === "typescript";

  editor.onWillDisposeModel((model) => {
    if (isGuarded(model)) retired.set(model.uri.toString(), model.getVersionId());
  });

  editor.onDidCreateModel((model) => {
    if (!isGuarded(model)) return;
    const floor = retired.get(model.uri.toString());
    if (floor === undefined || model.getVersionId() > floor) return;
    if (typeof model._overwriteVersionId === "function") {
      model._overwriteVersionId(floor + 1);
      return;
    }
    // Public-API fallback; setValue bumps the version even for identical text.
    const text = model.getValue();
    while (model.getVersionId() <= floor) model.setValue(text);
  });
}
