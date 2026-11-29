import type {
  FileSystemEvent,
  FileMetadata,
  FolderMetadata,
  FileSystemEventType,
  File
} from "./file-system-types.ts";
import { FileTransfer } from "./transfer.ts";
import {
  IdbContentStore,
  LocalMetadataStorage,
  type ContentStore,
  type MetadataStorage,
} from "./content-store.ts";
import { PersistingContentStore } from "./persistent-storage.ts";
import { RecentFiles, sanitizeRecents, type RecentEntry } from "./recent-files.ts";
import {
  ProjectStatus,
  sanitizeStatuses,
  type ProjectStatusMap,
} from "./project-status.ts";
import { t } from "@/i18n/runtime";

// Constants
const LS_METADATA_KEY = "scd:fs-metadata";
/** Where a blob that could not be parsed is kept, rather than overwritten. */
const LS_UNREADABLE_KEY = "scd:fs-metadata-unreadable";

// Type for the metadata structure stored in localStorage
interface FileSystemMetadata {
  files: Record<string, FileMetadata>;
  folders: Record<string, FolderMetadata>;
  folderContents: Record<
    string,
    {
      files: string[];
      folders: string[];
    }
  >;
  rootFolder: string;
  /** Recently opened file ids, newest first. See `recent-files.ts`. */
  recentFiles: RecentEntry[];
  /** Per-project compile and test verdicts. See `project-status.ts`. */
  projectStatus: ProjectStatusMap;
}

/**
 * Class representing a browser-based file system.
 */
export class FileSystem extends EventTarget {
  private static instance?: FileSystem;

  /**
   * The workspace-wide instance, created on first use.
   *
   * Constructing it eagerly, at module evaluation, made merely *importing*
   * this module throw wherever `localStorage` is absent — a worker, a test
   * file, any non-DOM context — long before anyone asked for a file system.
   */
  static getInstance(): FileSystem {
    if (!FileSystem.instance) {
      FileSystem.instance = new FileSystem();
    }
    return FileSystem.instance;
  }

  private metadata: FileSystemMetadata;
  private _transfer?: FileTransfer;
  private _recents?: RecentFiles;
  private _status?: ProjectStatus;

  /**
   * The app uses `getInstance()`; the defaults below are that composition.
   * Passing both collaborators gives an instance over its own storage, which
   * is how the tests exercise the mutating operations.
   */
  constructor(
    private readonly storage: MetadataStorage = new LocalMetadataStorage(),
    private readonly content: ContentStore = new PersistingContentStore(new IdbContentStore()),
  ) {
    super();
    const restored = this.readStoredMetadata();

    if (restored) {
      this.metadata = restored;
      // Blobs written before recents existed have no such field, and a corrupt
      // one must not break startup.
      this.metadata.recentFiles = sanitizeRecents(this.metadata.recentFiles);
      this.metadata.projectStatus = sanitizeStatuses(this.metadata.projectStatus);
      this.repairFolderOwnership();
    } else {
      // Create initial structure with root folder
      const rootFolderId = this.generateId();

      this.metadata = {
        files: {},
        folders: {
          [rootFolderId]: {
            id: rootFolderId,
            name: "@@Root",
            path: "/",
            createdAt: Date.now(),
            lastModified: Date.now()
          }
        },
        folderContents: {
          [rootFolderId]: {
            files: [],
            folders: []
          }
        },
        rootFolder: rootFolderId,
        recentFiles: [],
        projectStatus: {}
      };

      this.saveMetadata();
    }

    this.storage.watch?.(LS_METADATA_KEY, (raw) => this.adoptExternalWrite(raw));
  }

  /**
   * Takes on a workspace another tab wrote.
   *
   * Every tab holds the whole blob in memory and writes all of it back, so a
   * tab that ignores its siblings deletes their work at its next save — and
   * the orphaned contents stay in IndexedDB, invisible. Re-reading keeps the
   * tabs on one workspace; the open editor keeps its buffer and writes it
   * back as usual.
   */
  private adoptExternalWrite(raw: string): void {
    let incoming: FileSystemMetadata;

    try {
      incoming = JSON.parse(raw) as FileSystemMetadata;
    } catch (e) {
      // Nothing to adopt, and dropping what we have would be worse.
      console.error("Ignoring an unreadable workspace from another tab", e);
      return;
    }

    this.metadata = incoming;
    this.metadata.recentFiles = sanitizeRecents(this.metadata.recentFiles);
    this.metadata.projectStatus = sanitizeStatuses(this.metadata.projectStatus);
    this.repairFolderOwnership();

    this.emitEvent({ type: "fs:reloaded", id: this.metadata.rootFolder });
  }

  /**
   * Realigns every file's `folderId` with the folder that actually lists it.
   *
   * Moves used to update the listings alone, so blobs written by earlier
   * versions claim a file still lives in the folder it was dragged out of —
   * and the SmartC editor believes that claim when it decides where to put a
   * compiled `.asm`. The listings are the authority; this makes the field
   * agree with them once, at load.
   */
  private repairFolderOwnership(): void {
    let repaired = false;

    for (const [folderId, contents] of Object.entries(
      this.metadata.folderContents
    )) {
      for (const fileId of contents.files) {
        const file = this.metadata.files[fileId];
        if (file && file.folderId !== folderId) {
          file.folderId = folderId;
          repaired = true;
        }
      }
    }

    if (repaired) this.saveMetadata();
  }

  // Event handling methods
  addEventListener(
    eventType: FileSystemEventType,
    listener: EventListenerOrEventListenerObject,
    options?: boolean | AddEventListenerOptions
  ): void {
    super.addEventListener(eventType, listener, options);
  }

  removeEventListener(
    eventType: FileSystemEventType,
    listener: EventListenerOrEventListenerObject,
    options?: boolean | EventListenerOptions
  ): void {
    super.removeEventListener(eventType, listener, options);
  }

  private emitEvent(event: FileSystemEvent): void {
    // Create a custom event
    const payload = {
      detail: event,
      bubbles: false,
      cancelable: false
    }

    const customEvent = new CustomEvent<FileSystemEvent>(event.type, payload);
    super.dispatchEvent(customEvent);

    // Also dispatch to wildcard listeners if it's not already a wildcard event
    if (event.type !== "file:*" && event.type.startsWith("file:")) {
      const wildcardEvent = new CustomEvent<FileSystemEvent>("file:*", payload);
      super.dispatchEvent(wildcardEvent);
    }

    if (event.type !== "folder:*" && event.type.startsWith("folder:")) {
      const wildcardEvent = new CustomEvent<FileSystemEvent>("folder:*", payload);
      super.dispatchEvent(wildcardEvent);
    }
  }

  /**
   * The stored workspace, or null if there is none to read.
   *
   * A blob that will not parse used to throw straight out of the
   * constructor, which — since the module built its instance on import —
   * meant a blank page with no way back. It is moved aside instead, so the
   * app comes up on an empty workspace and the old bytes can still be
   * recovered by hand; the file contents themselves are in IndexedDB and
   * untouched either way.
   */
  private readStoredMetadata(): FileSystemMetadata | null {
    const stored = this.storage.getItem(LS_METADATA_KEY);
    if (!stored) return null;

    try {
      return JSON.parse(stored) as FileSystemMetadata;
    } catch (e) {
      console.error("Workspace metadata could not be read; starting fresh", e);
      this.storage.setItem(LS_UNREADABLE_KEY, stored);
      return null;
    }
  }

  private saveMetadata(): void {
    this.storage.setItem(LS_METADATA_KEY, JSON.stringify(this.metadata));
  }

  private generateId(): string {
    return crypto.randomUUID();
  }

  /**
   * Guards the one invariant paths depend on: within a folder, a name is
   * unique. Two files sharing a path make `getFileIdByPath` — and with it the
   * test runner's module resolution — pick one of them arbitrarily.
   *
   * Callers that would rather adapt than fail (imports, generated names) ask
   * for the sibling names first and pick a free one; see `uniqueNameIn` in
   * `transfer.ts` and `uniqueName` in `features/project/file-naming.ts`.
   */
  private assertFileNameFree(
    folderId: string,
    name: string,
    exceptFileId?: string
  ): void {
    const taken = this.metadata.folderContents[folderId].files.some(
      (id) => id !== exceptFileId && this.metadata.files[id]?.name === name
    );

    if (taken) {
      throw new Error(t("common.files.nameTaken", { name }));
    }
  }

  private assertFolderNameFree(parentFolderId: string, name: string): void {
    const taken = this.metadata.folderContents[parentFolderId].folders.some(
      (id) => this.metadata.folders[id]?.name === name
    );

    if (taken) {
      throw new Error(t("common.files.folderNameTaken", { name }));
    }
  }

  /**
   * Loads a file based on the provided file ID and retrieves its content and metadata.
   *
   * @param {string} fileId - The unique identifier of the file to load.
   * @return {Promise<File<T>>} A promise that resolves with the file's content and metadata.
   * @throws {Error} Throws an error if the file metadata is not found.
   */
  async loadFile<T>(fileId: string): Promise<File<T>> {
    const fileMetadata = this.metadata.files[fileId];
    if (!fileMetadata) {
      throw new Error(`File not found: ${fileId}`);
    }

    const content = (await this.content.get<T>(fileId)) as T;

    return {
      content,
      metadata: fileMetadata
    };
  }

  /**
   * Checks if a file with the given identifier exists in the metadata.
   *
   * @param {string} fileId - The unique identifier of the file to check.
   * @return {boolean} True if the file exists, otherwise false.
   */
  exists(fileId: string): boolean {
    return !!this.metadata.files[fileId];
  }

  /** The id of the workspace root, whose children are the projects. */
  get rootFolderId(): string {
    return this.metadata.rootFolder;
  }

  getFileMetadata(fileId: string): FileMetadata | null {
    return this.metadata.files[fileId] || null;
  }

  getFileIdByPath(path: string): string | null {
    for (const [fileId, contents] of Object.entries(
      this.metadata.files
    )) {
      if (contents.path === path) {
        return fileId;
      }
    }
    return null;
  }

  getFolderIdOfFile(fileId: string): string | null {
    for (const [folderId, contents] of Object.entries(
      this.metadata.folderContents
    )) {
      if (contents.files.includes(fileId)) {
        return folderId;
      }
    }
    return null;
  }

  /**
   * Saves the file content and updates the metadata for the specified file.
   *
   * @param {string} fileId - The identifier of the file to be saved.
   * @param {T} content - The content to be saved for the specified file.
   * @return {Promise<void>} A promise that resolves once the file has been successfully saved.
   * @throws {Error} If the file with the given fileId does not exist in the metadata.
   */
  async saveFile<T>(fileId: string, content: T): Promise<void> {
    if (!this.metadata.files[fileId]) {
      throw new Error(`File not found: ${fileId}`);
    }

    // Update content in IndexedDB
    await this.content.put(fileId, content);

    // Update metadata
    this.metadata.files[fileId].lastModified = Date.now();
    this.saveMetadata();

    this.emitEvent({
      type: "file:updated",
      id: fileId,
      metadata: this.metadata.files[fileId]
    });
  }

  /**
   * Renames a file (name + path). The file `type` is preserved.
   *
   * @param {string} fileId - The identifier of the file to rename.
   * @param {string} newName - The new file name.
   * @return {Promise<void>}
   * @throws {Error} If the file does not exist.
   */
  async renameFile(fileId: string, newName: string): Promise<void> {
    const meta = this.metadata.files[fileId];
    if (!meta) {
      throw new Error(`File not found: ${fileId}`);
    }

    const folderId = this.getFolderIdOfFile(fileId);
    const folderPath = folderId ? this.metadata.folders[folderId].path : "";

    if (folderId) {
      this.assertFileNameFree(folderId, newName, fileId);
    }

    meta.name = newName;
    meta.path = `${folderPath === "/" ? "" : folderPath}/${newName}`;
    meta.lastModified = Date.now();
    this.saveMetadata();

    this.emitEvent({
      type: "file:renamed",
      id: fileId,
      metadata: meta
    });
  }

  async deleteFile(fileId: string): Promise<void> {
    const fileMetadata = this.metadata.files[fileId];
    if (!fileMetadata) {
      throw new Error(`File not found: ${fileId}`);
    }

    // Find the folder containing this file
    let parentFolderId: string | null = null;

    for (const [folderId, contents] of Object.entries(
      this.metadata.folderContents
    )) {
      if (contents.files.includes(fileId)) {
        parentFolderId = folderId;
        break;
      }
    }

    if (!parentFolderId) {
      throw new Error(`File not associated with any folder: ${fileId}`);
    }

    const metadata = { ...fileMetadata };

    // Delete from IndexedDB
    await this.content.delete(fileId);

    // Update metadata
    delete this.metadata.files[fileId];
    this.recents.forget(fileId);
    this.status.forgetTests(fileId);
    this.metadata.folderContents[parentFolderId].files =
      this.metadata.folderContents[parentFolderId].files.filter(
        (id) => id !== fileId
      );

    this.saveMetadata();

    this.emitEvent({
      type: "file:deleted",
      id: fileId,
      metadata
    });
  }

  /**
   * Adds a new file to the specified folder.
   *
   * @param {string} folderId - The ID of the folder where the file should be added.
   * @param {string} name - The name of the file to be added.
   * @param {string} type - The type name of the file to be added.
   * @param {T} content - The content of the file to be stored.
   * @return {Promise<string>} A promise that resolves to the ID of the newly created file.
   * @throws {Error} If the specified folder ID does not exist.
   */
  async addFile<T>(
    folderId: string,
    name: string,
    type: string,
    content: T
  ): Promise<string> {
    if (!this.metadata.folders[folderId]) {
      throw new Error(`Folder not found: ${folderId}`);
    }

    this.assertFileNameFree(folderId, name);

    // Generate a new file ID
    const fileId = this.generateId();
    const folderPath = this.metadata.folders[folderId].path;
    const filePath = `${folderPath === "/" ? "" : folderPath}/${name}`;

    // Content first: a listed file whose content never landed reads back as
    // undefined, and every editor hands that straight to Monaco.
    await this.content.put(fileId, content);

    // Add file metadata
    this.metadata.files[fileId] = {
      id: fileId,
      folderId,
      name,
      type,
      path: filePath,
      lastModified: Date.now()
    };

    // Add to folder contents
    this.metadata.folderContents[folderId].files.push(fileId);
    this.saveMetadata();

    this.emitEvent({
      type: "file:added",
      id: fileId,
      metadata: this.metadata.files[fileId],
      relatedId: folderId
    });

    return fileId;
  }

  // Folder operations
  /**
   * Creates a new folder inside the given parent.
   *
   * Takes the parent's **id**, not its path: two projects may carry the same
   * name, and then their paths are identical, so a path cannot identify a
   * folder. Use `rootFolderId` for a top-level folder.
   *
   * @param {string} parentFolderId - The id of the folder to create in.
   * @param {string} name - The name of the new folder to be created.
   * @return {Promise<string>} - A promise that resolves with the unique ID of the newly created folder.
   * @throws {Error} - Throws an error if the parent folder is not found.
   */
  async createFolder(parentFolderId: string, name: string): Promise<string> {
    const parent = this.metadata.folders[parentFolderId];

    if (!parent) {
      throw new Error(`Parent folder not found: ${parentFolderId}`);
    }

    this.assertFolderNameFree(parentFolderId, name);

    // Generate a new folder ID
    const folderId = this.generateId();
    const folderPath = `${parent.path === "/" ? "" : parent.path}/${name}`;

    // Add folder metadata
    this.metadata.folders[folderId] = {
      id: folderId,
      name,
      path: folderPath,
      createdAt: Date.now(),
      lastModified: Date.now()
    };

    // Initialize folder contents
    this.metadata.folderContents[folderId] = {
      files: [],
      folders: []
    };

    // Add to parent folder contents
    this.metadata.folderContents[parentFolderId].folders.push(folderId);

    this.saveMetadata();

    this.emitEvent({
      type: "folder:created",
      id: folderId,
      metadata: this.metadata.folders[folderId],
      relatedId: parentFolderId
    });

    return folderId;
  }

  /**
   * Deletes a folder specified by its unique identifier. If the folder is not found or if the folder
   * is the root folder, an error will be thrown. This method performs a recursive deletion of all
   * contents within the folder and updates the folder's parent metadata accordingly.
   *
   * @param {string} folderId - The unique identifier of the folder to be deleted.
   * @return {Promise<void>} Resolves when the folder has been successfully deleted, or rejects with an error if the operation fails.
   */
  async deleteFolder(folderId: string): Promise<void> {
    if (!this.metadata.folders[folderId]) {
      throw new Error(`Folder not found: ${folderId}`);
    }

    if (folderId === this.metadata.rootFolder) {
      throw new Error(t("common.files.deleteRoot"));
    }

    const metadata = { ...this.metadata.folders[folderId] };

    // Find and update parent folder
    let parentFolderId: string | null = null;

    for (const [fId, contents] of Object.entries(
      this.metadata.folderContents
    )) {
      if (contents.folders.includes(folderId)) {
        parentFolderId = fId;
        break;
      }
    }

    // Recursively delete folder contents
    const removedFiles = await this.recursiveDeleteFolder(folderId);

    if (parentFolderId) {
      // Remove from parent folder contents
      this.metadata.folderContents[parentFolderId].folders =
        this.metadata.folderContents[parentFolderId].folders.filter(
          (id) => id !== folderId
        );
    }

    this.saveMetadata();

    // A deleted project takes its verdicts with it. A no-op for a subfolder,
    // which is never a status key. Only now: it announces `status:updated`,
    // and a listener walking the tree before the parent lets go would find a
    // folder listed whose contents are already gone.
    this.status.forgetProject(folderId);

    // Announced only now: a listener reacting to a deletion that is not yet
    // written would read a workspace that no reload would reproduce.
    for (const removed of removedFiles) {
      this.emitEvent({
        type: "file:deleted",
        id: removed.metadata.id,
        metadata: removed.metadata,
        relatedId: removed.folderId
      });
    }

    this.emitEvent({
      type: "folder:deleted",
      id: folderId,
      metadata,
      relatedId: parentFolderId || undefined
    });
  }

  /** Removes a subtree and reports the files it took with it, for the caller to announce. */
  private async recursiveDeleteFolder(
    folderId: string
  ): Promise<{ metadata: FileMetadata; folderId: string }[]> {
    const contents = this.metadata.folderContents[folderId];
    const removed: { metadata: FileMetadata; folderId: string }[] = [];

    // Delete all files in this folder
    for (const fileId of contents.files) {
      const metadata = { ...this.metadata.files[fileId] };
      await this.content.delete(fileId);
      delete this.metadata.files[fileId];
      this.recents.forget(fileId);
      this.status.forgetTests(fileId);
      removed.push({ metadata, folderId });
    }

    // Recursively delete all subfolders
    for (const subFolderId of contents.folders) {
      removed.push(...(await this.recursiveDeleteFolder(subFolderId)));
    }

    // Delete folder metadata
    delete this.metadata.folders[folderId];
    delete this.metadata.folderContents[folderId];

    return removed;
  }

  /**
   * Renames a folder identified by its folderId to a new name.
   *
   * @param {string} folderId - The unique identifier of the folder to be renamed.
   * @param {string} newName - The new name for the folder.
   * @return {Promise<void>} A promise that resolves when the folder renaming operation is complete or rejects if an error occurs.
   */
  async renameFolder(folderId: string, newName: string): Promise<void> {
    if (!this.metadata.folders[folderId]) {
      throw new Error(`Folder not found: ${folderId}`);
    }

    if (folderId === this.metadata.rootFolder) {
      throw new Error(t("common.files.renameRoot"));
    }

    const oldPath = this.metadata.folders[folderId].path;
    const parentPath = oldPath.substring(0, oldPath.lastIndexOf("/"));
    const newPath = `${parentPath}/${newName}`;

    // Update folder path
    this.metadata.folders[folderId].name = newName;
    this.metadata.folders[folderId].path = newPath;
    this.metadata.folders[folderId].lastModified = Date.now();

    // Update paths of all files and subfolders
    await this.updatePathsRecursively(folderId, oldPath, newPath);

    this.saveMetadata();

    this.emitEvent({
      type: "folder:renamed",
      id: folderId,
      metadata: this.metadata.folders[folderId]
    });
  }

  private async updatePathsRecursively(
    folderId: string,
    oldBasePath: string,
    newBasePath: string
  ): Promise<void> {
    const contents = this.metadata.folderContents[folderId];

    // Update file paths
    for (const fileId of contents.files) {
      const fileMeta = this.metadata.files[fileId];
      fileMeta.path = newBasePath + fileMeta.path.slice(oldBasePath.length);
    }

    // Update subfolder paths
    for (const subFolderId of contents.folders) {
      const folderMeta = this.metadata.folders[subFolderId];
      const oldSubPath = folderMeta.path;
      const newSubPath = newBasePath + oldSubPath.slice(oldBasePath.length);

      folderMeta.path = newSubPath;

      // Recursive update for subfolders
      await this.updatePathsRecursively(subFolderId, oldSubPath, newSubPath);
    }
  }

  /**
   * Moves a file from its current folder to a target folder within the file system metadata.
   *
   * @param {string} fileId - The unique identifier of the file to be moved.
   * @param {string} targetFolderId - The unique identifier of the target folder where the file should be moved.
   * @return {Promise<void>} Resolves when the file has been successfully moved, or throws an error
   * if the file, target folder, or source folder cannot be found.
   */
  async moveFile(fileId: string, targetFolderId: string): Promise<void> {
    if (!this.metadata.files[fileId]) {
      throw new Error(`File not found: ${fileId}`);
    }

    if (!this.metadata.folders[targetFolderId]) {
      throw new Error(`Target folder not found: ${targetFolderId}`);
    }

    // Find current parent folder
    let sourceFolderId: string | null = null;

    for (const [folderId, contents] of Object.entries(
      this.metadata.folderContents
    )) {
      if (contents.files.includes(fileId)) {
        sourceFolderId = folderId;
        break;
      }
    }

    if (!sourceFolderId) {
      throw new Error(`File not associated with any folder: ${fileId}`);
    }

    if (sourceFolderId === targetFolderId) {
      return; // Already in the target folder
    }

    this.assertFileNameFree(targetFolderId, this.metadata.files[fileId].name);

    // Update the file's owner and path
    const fileName = this.metadata.files[fileId].name;
    const targetFolderPath = this.metadata.folders[targetFolderId].path;
    this.metadata.files[fileId].folderId = targetFolderId;
    this.metadata.files[fileId].path =
      `${targetFolderPath === "/" ? "" : targetFolderPath}/${fileName}`;
    this.metadata.files[fileId].lastModified = Date.now();

    // Remove from source folder
    this.metadata.folderContents[sourceFolderId].files =
      this.metadata.folderContents[sourceFolderId].files.filter(
        (id) => id !== fileId
      );

    // Add to target folder
    this.metadata.folderContents[targetFolderId].files.push(fileId);

    this.saveMetadata();

    this.emitEvent({
      type: "file:moved",
      id: fileId,
      metadata: this.metadata.files[fileId],
      relatedId: targetFolderId
    });
  }

  /**
   * Moves a folder, with everything below it, into another folder. File and folder
   * ids stay the same; only parents and paths change, so open editors keep their file.
   *
   * @param {string} folderId - The folder to move.
   * @param {string} targetFolderId - The folder to move it into.
   * @throws {Error} For the root folder, a target inside the folder itself, or a name clash.
   */
  async moveFolder(folderId: string, targetFolderId: string): Promise<void> {
    const folder = this.metadata.folders[folderId];
    if (!folder) throw new Error(`Folder not found: ${folderId}`);
    if (!this.metadata.folders[targetFolderId]) throw new Error(`Target folder not found: ${targetFolderId}`);
    if (folderId === this.metadata.rootFolder) throw new Error("The root folder cannot be moved.");

    for (let id: string | null = targetFolderId; id; id = this.parentFolderOf(id)) {
      if (id === folderId) throw new Error("A folder cannot be moved into itself.");
    }

    const sourceParentId = this.parentFolderOf(folderId);
    if (!sourceParentId) throw new Error(`Folder not associated with any parent: ${folderId}`);
    if (sourceParentId === targetFolderId) return;

    this.assertFolderNameFree(targetFolderId, folder.name);

    const oldPath = folder.path;
    const targetPath = this.metadata.folders[targetFolderId].path;
    const newPath = `${targetPath === "/" ? "" : targetPath}/${folder.name}`;

    this.metadata.folderContents[sourceParentId].folders =
      this.metadata.folderContents[sourceParentId].folders.filter((id) => id !== folderId);
    this.metadata.folderContents[targetFolderId].folders.push(folderId);

    folder.path = newPath;
    folder.lastModified = Date.now();
    await this.updatePathsRecursively(folderId, oldPath, newPath);

    this.saveMetadata();

    this.emitEvent({
      type: "folder:moved",
      id: folderId,
      metadata: folder,
      relatedId: targetFolderId
    });
  }

  private parentFolderOf(folderId: string): string | null {
    for (const [id, contents] of Object.entries(this.metadata.folderContents)) {
      if (contents.folders.includes(folderId)) return id;
    }
    return null;
  }

  // Browsing operations
  /**
   * Retrieves the contents of a specified folder, including both subfolders and files.
   *
   * @param {string} folderId - The unique identifier of the folder whose contents are to be listed.
   * @return {Promise<{folders: {id: string, metadata: FolderMetadata}[], files: {id: string, metadata: FileMetadata}[]}>}
   * A promise that resolves to an object containing two arrays:
   * - `folders`: An array of objects, each representing a subfolder with its `id` and `metadata`.
   * - `files`: An array of objects, each representing a file with its `id` and `metadata`.
   *
   * @throws {Error} If the folder with the specified `folderId` is not found.
   */
  listFolderContents(folderId?: string): {
    folders: { id: string; metadata: FolderMetadata }[];
    files: { id: string; metadata: FileMetadata }[];
  } {

    const folderIdToUse = folderId ?? this.metadata.rootFolder;

    if (!this.metadata.folderContents[folderIdToUse]) {
      throw new Error(`Folder not found: ${folderIdToUse}`);
    }

    const contents = this.metadata.folderContents[folderIdToUse];

    return {
      folders: contents.folders.map((id) => ({
        id,
        metadata: this.metadata.folders[id]
      })),
      files: contents.files.map((id) => ({
        id,
        metadata: this.metadata.files[id]
      }))
    };
  }

  /**
   * Retrieves the metadata of every file at or below a folder, at any depth.
   *
   * `listFolderContents` is deliberately one level deep; this is its recursive
   * counterpart, for callers that need a whole project at once. Files of a
   * folder come before its subfolders' files, in declaration order.
   *
   * @param {string} folderId - The folder to start from (default: the root folder).
   * @return {FileMetadata[]} Metadata for every file in the subtree.
   * @throws {Error} If the folder with the specified ID is not found.
   */
  listFilesRecursive(folderId?: string): FileMetadata[] {
    const startId = folderId ?? this.metadata.rootFolder;

    if (!this.metadata.folderContents[startId]) {
      throw new Error(`Folder not found: ${startId}`);
    }

    const found: FileMetadata[] = [];

    const visit = (id: string) => {
      const contents = this.metadata.folderContents[id];
      if (!contents) return;
      for (const fileId of contents.files) {
        const metadata = this.metadata.files[fileId];
        if (metadata) found.push(metadata);
      }
      for (const subFolderId of contents.folders) visit(subFolderId);
    };

    visit(startId);

    return found;
  }

  /**
   * Retrieves the metadata of a folder by its ID.
   *
   * @param {string} folderId - The unique identifier of the folder to retrieve.
   * @return {Promise<{metadata: FolderMetadata}>} A promise resolving to an object containing the folder's metadata.
   * @throws {Error} If the folder with the specified ID is not found.
   */
  getFolder(folderId: string): FolderMetadata {
    if (!this.metadata.folders[folderId]) {
      throw new Error(`Folder not found: ${folderId}`);
    }
    return this.metadata.folders[folderId];
  };

  /**
   * Headless download/upload/import service, composed lazily. The real
   * `FileSystem` satisfies the service's structural `TransferFs` interface.
   */
  get transfer(): FileTransfer {
    return (this._transfer ??= new FileTransfer(this));
  }

  /**
   * Recently opened files, composed lazily. Persisted with the rest of the
   * metadata, so reads stay synchronous.
   */
  get recents(): RecentFiles {
    return (this._recents ??= new RecentFiles({
      getRecents: () => this.metadata.recentFiles,
      setRecents: (recents) => {
        this.metadata.recentFiles = recents;
        this.saveMetadata();
      },
      exists: (fileId) => this.exists(fileId),
    }));
  }

  /**
   * Per-project compile and test verdicts, composed lazily. Persisted with
   * the rest of the metadata, so reads stay synchronous.
   */
  get status(): ProjectStatus {
    return (this._status ??= new ProjectStatus({
      getStatuses: () => this.metadata.projectStatus,
      setStatuses: (statuses) => {
        this.metadata.projectStatus = statuses;
        this.saveMetadata();
        // Recents can stay silent because only the recents list reads them.
        // A verdict is read by the rail, on a different surface from the one
        // that wrote it, so a write nobody hears would show as a cell that
        // never updates after a test run.
        this.emitEvent({ type: "status:updated", id: this.metadata.rootFolder });
      },
    }));
  }

}
