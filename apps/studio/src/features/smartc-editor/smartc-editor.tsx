import { useCallback, useMemo, useRef, useState } from "react";
import Editor, { type OnMount, type OnValidate } from "@monaco-editor/react";
import { Code2, Fuel, Loader2 } from "lucide-react";
import type * as Monaco from "monaco-editor";
import { useMonacoTheme } from "@/theme/use-monaco-theme";
import { registerSmartC, SMARTC_LANGUAGE_ID } from "./language/register.ts";
import {
  EditorFileActions,
  registerEditorFileActions,
} from "@/components/ui/editor/file-actions.tsx";
import { useFollowedFile } from "@/components/ui/editor/use-followed-file.ts";
import {
  SurfaceToolbar,
  ToolbarButton,
  ToolbarDiagnostic,
} from "@/components/ui/surface-toolbar.tsx";
import { toast } from "sonner";
import { AreaHelp } from "@/components/ui/area-help";
import { SmartC } from "smartc-signum-compiler";
import { ConfirmationDialog } from "@/components/ui/confirmation-dialog.tsx";
import { useFileSystem } from "@/hooks/use-file-system.ts";
import { useAssistantEditor, useEditorHandles } from "@/features/assistant/ui/use-assistant-editor";
import { type File, FileSystem } from "@/lib/file-system";
import { FileTypes } from "@/features/project/filetype-icons.tsx";
import { findProjectOfFolder } from "@/features/project/project-root";
import { isContractFile } from "@/features/project/contract";
import { analyzeWithCompiler } from "./language/compiler-symbols";
import { EDITOR_SCROLLBAR } from "@/theme/monaco-themes";
import { t } from "@/i18n/runtime";
import { firstBlockingMarker } from "@/features/analysis/diagnostics";
import { cancelGasCheck, clearGasCheck, runGasCheck, type GasCheck } from "./gas-check";

async function createAssemblyFile(
  folderId: string,
  fileName: string,
  code: string,
) {
  try {
    const fs = FileSystem.getInstance();
    const folder = fs.getFolder(folderId);
    if (!folder) {
      throw new Error("Could not find folder:" + folderId);
    }
    const compiler = new SmartC({
      language: "C",
      sourceCode: code,
    });
    compiler.compile();
    const assembly = compiler.getAssemblyCode();
    await fs.addFile(folderId, fileName, FileTypes.ASM, assembly);
    toast.success(t("smartc-editor.compile.created"));
  } catch (e) {
    console.error(e);
    toast.error(t("smartc-editor.compile.createFailed", { message: (e as Error).message }));
  }
}

async function updateAssemblyFile(fileId: string, code: string) {
  try {
    const fs = FileSystem.getInstance();
    if (!fs.exists(fileId)) {
      throw new Error("Could not find file:" + fileId);
    }
    if (fs.getFileMetadata(fileId)?.type !== FileTypes.ASM) {
      throw new Error("Existing File is not an Assembly file");
    }
    const compiler = new SmartC({
      language: "C",
      sourceCode: code,
    });
    compiler.compile();
    const assembly = compiler.getAssemblyCode();
    await fs.saveFile(fileId, assembly);
    toast.success(t("smartc-editor.compile.updated"));
  } catch (e) {
    console.error(e);
    toast.error(t("smartc-editor.compile.updateFailed", { message: (e as Error).message }));
  }
}

const COMPILE_HOTKEY =
  typeof navigator !== "undefined" && /Mac|iP(hone|ad|od)/i.test(navigator.userAgent)
    ? "\u21e7\u2318C"
    : "Ctrl+Shift+C";

interface Props {
  file: File;
}

enum ActionType {
  Compile = "compile",
}

/** The gas check's result in the toolbar strip; the warning itself is also a marker. */
function GasStatus({ check }: { check: GasCheck }) {
  switch (check.state) {
    case "running":
      return <ToolbarDiagnostic tone="info">{t("smartc-editor.gas.running")}</ToolbarDiagnostic>;
    case "warning":
      return (
        <ToolbarDiagnostic tone="warning" title={check.message}>
          {check.message}
        </ToolbarDiagnostic>
      );
    case "ok": {
      const text = t(check.atLeast ? "smartc-editor.gas.okAtLeast" : "smartc-editor.gas.ok", {
        worstCase: check.worstCase,
        activation: check.activation,
      });
      return (
        <ToolbarDiagnostic tone={check.atLeast ? "info" : "good"} title={text}>
          {text}
        </ToolbarDiagnostic>
      );
    }
    case "failed": {
      // Usually a compile error, which the strip already shows; but the analysis itself can fail too.
      const text = t("smartc-editor.gas.failed", { message: check.message });
      return (
        <ToolbarDiagnostic tone="warning" title={text}>
          {text}
        </ToolbarDiagnostic>
      );
    }
    default:
      return null;
  }
}

function SmartCEditor({ file }: Props) {
  const fs = useFileSystem();
  const {
    text: code,
    isDirty,
    onChange: handleEditorChange,
    saveNow: saveSmartCFile,
    download,
  } = useFollowedFile(file, {
    // The rail's Write cell reports this, and `handleValidate` is the wrong
    // place for it: Monaco validates the *buffer*, while `lastModified`
    // describes the *save*. Filing a buffer verdict under a save timestamp
    // would report a fault in code that is not on disk. Both halves have to
    // describe the same bytes, so the verdict goes where the bytes land.
    onSaved: (written) => {
      const projectId = findProjectOfFolder(fs, file.metadata.folderId);
      const saved = fs.getFileMetadata(file.metadata.id);
      if (!projectId || !saved || !isContractFile(saved.name)) return;

      // Never throws, and is the same call the language service makes for its
      // markers — one implementation of "does this compile", not two.
      const { error } = analyzeWithCompiler(written);
      fs.status.recordCompile(projectId, {
        sourceModified: saved.lastModified,
        errorCount: error ? 1 : 0,
      });
    },
  });
  const [validationError, setValidationError] = useState("");
  const monacoTheme = useMonacoTheme();
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const isValid = !validationError;

  // TODO: candidate for being extracted to some FilePath lib
  const baseName = useMemo(() => {
    if (!file) return "";
    return file.metadata.name.split(".")[0];
  }, [file]);

  /*
   * On-demand gas check (#55): Compile and "Check gas" run it, an edit clears it. It
   * used to be part of the as-you-type lint, which made every lint wait seconds on
   * contracts with long loops. Refs, not state, so the editor action registered once
   * at mount still reaches the live editor.
   */
  const editorRef = useRef<Monaco.editor.IStandaloneCodeEditor | null>(null);
  const monacoRef = useRef<typeof Monaco | null>(null);
  const [gas, setGas] = useState<GasCheck>({ state: "idle" });
  const gasShown = useRef(false);
  const gasSeq = useRef(0);
  const gasRunning = useRef(false);

  const checkGas = useCallback(async () => {
    const editor = editorRef.current;
    const monaco = monacoRef.current;
    const model = editor?.getModel();
    if (!monaco || !model) return;
    const seq = ++gasSeq.current;
    const version = model.getVersionId();
    setGas({ state: "running" });
    gasRunning.current = true;
    const result = await runGasCheck(monaco, model);
    if (seq !== gasSeq.current) return; // a newer check or an edit took over
    gasRunning.current = false;
    if (result) {
      gasShown.current = true;
      setGas(result);
    } else if (!model.isDisposed() && model.getVersionId() === version) {
      setGas({ state: "idle" }); // the worker failed; the user can try again
    }
  }, []);

  const resetGas = useCallback(() => {
    gasSeq.current++;
    const monaco = monacoRef.current;
    const model = editorRef.current?.getModel();
    if (gasShown.current && monaco && model) clearGasCheck(monaco, model);
    if (gasRunning.current && model) cancelGasCheck(model);
    gasShown.current = false;
    gasRunning.current = false;
    setGas((g) => (g.state === "idle" ? g : { state: "idle" }));
  }, []);

  const compileSmartC = useCallback(async () => {
    void checkGas();
    const { files } = fs.listFolderContents(file.metadata.folderId);
    if (files.find(({ metadata: { type } }) => type === FileTypes.ASM)) {
      setShowConfirmDialog(true);
      return;
    }

    const fileName = baseName + ".asm";
    return createAssemblyFile(file.metadata.folderId, fileName, code);
  }, [baseName, code]);

  const recompileSmartC = useCallback(async () => {
    if (!code) {
      console.warn("No Code");
      return;
    }
    const { files } = fs.listFolderContents(file.metadata.folderId);
    const existingFile = files.find((f) => f.metadata.type === FileTypes.ASM);
    if (!existingFile) {
      return toast.error(t("smartc-editor.compile.noAsmFile"));
    }
    return updateAssemblyFile(existingFile.id, code);
  }, [code, baseName]);

  const assistant = useEditorHandles();
  useAssistantEditor({ ...assistant, file });

  const handleEditorDidMount: OnMount = (editor, monaco) => {
    assistant.capture(editor, monaco);
    editorRef.current = editor;
    monacoRef.current = monaco as unknown as typeof Monaco;
    // Any change makes the gas result stale: typing, an assistant write, a reload.
    editor.onDidChangeModelContent(resetGas);
    editor.addAction({
      id: ActionType.Compile,
      // TODO: this is not good... we need to use events
      run: compileSmartC,
      label: t("smartc-editor.compile.action"),
      keybindings: [
        monaco.KeyMod.CtrlCmd | monaco.KeyMod.Shift | monaco.KeyCode.KeyC,
      ],
    });
    registerEditorFileActions(editor, monaco, { onDownload: download });
  };

  const handleValidate: OnValidate = (markers) => {
    // Only compile errors block save/compile; warnings and analysis markers are informational.
    const MARKER_SEVERITY_ERROR = 8; // monaco.MarkerSeverity.Error
    setValidationError(firstBlockingMarker(markers, MARKER_SEVERITY_ERROR)?.message ?? "");
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <SurfaceToolbar
        verbs={
          <>
            <ToolbarButton
              weight="primary"
              onClick={compileSmartC}
              disabled={!isValid}
              title={
                isValid
                  ? t("smartc-editor.compile.hint", { hotkey: COMPILE_HOTKEY })
                  : t("smartc-editor.compile.fixFirst")
              }
            >
              <Code2 className="h-4 w-4" />
              {t("smartc-editor.compile.button")}
            </ToolbarButton>
            <ToolbarButton
              onClick={() => void checkGas()}
              disabled={!isValid}
              title={isValid ? t("smartc-editor.gas.hint") : t("smartc-editor.compile.fixFirst")}
            >
              {gas.state === "running" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Fuel className="h-4 w-4" />}
              {t("smartc-editor.gas.button")}
            </ToolbarButton>
            <AreaHelp label={t("smartc-editor.help.title")} docsPage="guides/writing-code">
              <p className="font-medium">{t("smartc-editor.help.title")}</p>
              <p>{t("smartc-editor.help.live")}</p>
              <p>{t("smartc-editor.help.compile")}</p>
              <p>{t("smartc-editor.help.gas")}</p>
            </AreaHelp>
          </>
        }
        context={
          !isValid ? (
            <ToolbarDiagnostic tone="error">{validationError}</ToolbarDiagnostic>
          ) : (
            <GasStatus check={gas} />
          )
        }
        readout={
          <EditorFileActions
            isDirty={isDirty}
            onSave={saveSmartCFile}
            onDownload={download}
          />
        }
      />
      <div className="min-h-0 flex-1 rounded">
        <Editor
          height="100%"
          defaultLanguage={SMARTC_LANGUAGE_ID}
          value={code}
          theme={monacoTheme}
          onChange={handleEditorChange}
          beforeMount={(monaco) => registerSmartC(monaco)}
          onMount={handleEditorDidMount}
          onValidate={handleValidate}
          options={{
            minimap: { enabled: true },
            scrollbar: EDITOR_SCROLLBAR,
            scrollBeyondLastLine: false,
            fontSize: 14,
            wordWrap: "on",
            automaticLayout: true,
            tabSize: 2,
            lineNumbers: "on",
            glyphMargin: true,
            snippetSuggestions: "top",
            suggestOnTriggerCharacters: true,
            renderValidationDecorations: "on",
            wordBasedSuggestions: "off",
          }}
        />
      </div>
      <ConfirmationDialog
        open={showConfirmDialog}
        onOpenChange={setShowConfirmDialog}
        onConfirm={recompileSmartC}
        title={t("smartc-editor.compile.overwriteTitle")}
        description={t("smartc-editor.compile.overwrite")}
        confirmText={t("smartc-editor.compile.recompile")}
        cancelText={t("common.actions.cancel")}
        variant="destructive"
      />
    </div>
  );
}

export default SmartCEditor;
