import { z } from "zod";

/*
 * The single source of truth for what an AI agent may do in the Studio. The relay
 * advertises exactly these tools and the Studio validates every call against the same
 * schemas, so a drifting copy on either side is impossible. There is deliberately no
 * wallet, account, network or deploy tool: the agent works on code, never on funds.
 */

const path = z.string().startsWith("/");
const project = z.string().min(1);

const schemas = {
  list_projects: z.object({}).strict(),
  list_files: z.object({ project: z.string().min(1) }).strict(),
  read_file: z.object({ path, from: z.number().int().min(1).optional(), to: z.number().int().min(1).optional() }).strict(),
  write_file: z.object({ path, content: z.string().max(1_000_000) }).strict(),
  edit_file: z.object({ path, old: z.string().min(1), new: z.string() }).strict(),
  delete_file: z.object({ path }).strict(),
  create_project: z.object({ name: z.string().min(1).max(64) }).strict(),
  get_editor_context: z.object({}).strict(),
  open_file: z.object({ path, line: z.number().int().min(1).optional() }).strict(),
  compile: z.object({ path, assembly: z.boolean().optional() }).strict(),
  analyze_gas: z.object({ path, loopCap: z.number().int().min(1).max(1000).optional() }).strict(),
  lint: z.object({ path }).strict(),
  run_tests: z.object({ project: z.string().min(1), file: path.optional(), test: z.array(z.string()).min(1).optional() }).strict(),
  create_folder: z.object({ path }).strict(),
  delete_folder: z.object({ path }).strict(),
  move_path: z.object({ from: path, to: path }).strict(),
  git_status: z.object({ project }).strict(),
  git_pull: z.object({ project }).strict(),
  git_push: z.object({ project, message: z.string().min(1).max(5000) }).strict(),
  run_scenario: z.object({ path, extraBlocks: z.number().int().min(0).max(100).optional() }).strict(),
};

export type ToolName = keyof typeof schemas;
export type ToolArgs<N extends ToolName> = z.infer<(typeof schemas)[N]>;
export type ToolKind = "global" | "read" | "write";

export interface ToolDef {
  name: ToolName;
  description: string;
  input: z.ZodObject;
  kind: ToolKind;
  timeoutMs: number;
}

const P = "Paths are absolute within the Studio workspace: /<project>/<file>, e.g. /my-contract/contract.smart.c.";

const SCENARIO_FORMAT = [
  "Scenario file format (*.scenario.json, JSON5 allowed): { \"version\": 3, \"transactions\": [{ \"blockheight\": <n, 0-based>, \"sender\": \"<account id>\", \"recipient\": \"<contract id>\", \"amount\": \"<NQT>\", \"messageArr\"?: [\"<long>\", ...], \"messageText\"?: \"<text>\", \"messageHex\"?: \"<hex>\", \"txid\"?: \"<id>\" }],",
  "\"creator\"?: \"<account id, default 555>\", \"contractId\"?: \"<id>\", \"accounts\"?: [{ \"id\": \"<account id>\", \"balance\"?: \"<NQT>\", \"label\"?: \"<name>\" }], \"initializers\"?: { \"<name>\": \"<value>\" } }.",
  "Ids and amounts are numeric strings; amounts are in NQT (1 Signa = 100000000) and may use _ separators, e.g. \"5_0000_0000\".",
  "The contract is loaded at contractId, else at the recipient all transactions share, else 999; initializers become #define TESTBED_<name> with the testbed's rules: a JSON number is a number, a string is text (max 8 chars), \"123n\" is a big number. List senders in accounts with enough balance.",
  "The same file runs in a test: import scenario from \"./x.scenario.json\"; testbed.runScenario(scenario.transactions). Version 2 files still load.",
].join(" ");

function def<N extends ToolName>(name: N, kind: ToolKind, timeoutMs: number, description: string): ToolDef {
  return { name, kind, timeoutMs, description, input: schemas[name] };
}

export const CATALOG: readonly ToolDef[] = [
  def("list_projects", "global", 10_000, "Lists all Studio projects with their contract file, test files and the latest compile and test verdicts."),
  def("list_files", "read", 10_000, "Lists the file tree of one project. Takes the project name; returns absolute file paths."),
  def("read_file", "read", 10_000, `Reads a file and returns its content with line numbers, optionally limited to the 1-based line range from..to. ${P}`),
  def("write_file", "write", 10_000, `Creates or overwrites a file with the given content. Covered by checkpoints, so the user can undo it. ${P}`),
  def("edit_file", "write", 10_000, `Replaces text in a file. 'old' must match exactly once, otherwise the call fails with edit_no_match or edit_ambiguous. ${P}`),
  def("delete_file", "write", 10_000, `Deletes a file. Covered by checkpoints, so the user can undo it. ${P}`),
  def("create_project", "write", 10_000, "Creates a new project containing one SmartC contract from the starter template. Returns the project name, its path and the contract's path."),
  def("get_editor_context", "global", 10_000, "Returns the file open in the Studio editor, the cursor, the selection and the current diagnostics."),
  def("open_file", "read", 10_000, `Shows a file, optionally at a 1-based line, to the user in the Studio editor. ${P}`),
  def("compile", "read", 30_000, `Compiles a SmartC file. Returns ok or errors [{line, col, message}], code and data page stats, and optionally the assembly. ${P}`),
  def("analyze_gas", "read", 30_000, `Analyses the gas cost of a SmartC file. Returns min/max steps and Signa per handler, the post-loop cost, flags and the comparison with activationAmount. ${P}`),
  def("lint", "read", 30_000, `Lints a SmartC file. Returns findings [{rule, severity, line, message, hint}]. ${P}`),
  def("run_tests", "read", 120_000, "Runs the project's tests in the Studio worker, exactly like the test panel. Returns a summary and failures with expected/actual, source position and truncated console output."),
  def("create_folder", "write", 10_000, `Creates one folder inside a project; its parent folder must exist. Projects themselves cannot be created this way (use create_project). ${P}`),
  def("delete_folder", "write", 10_000, `Deletes a folder inside a project with everything in it and returns the deleted file paths. Covered by checkpoints, so the user can undo it. ${P}`),
  def("move_path", "write", 10_000, `Renames or moves a file or folder inside one project, like mv. 'to' must not exist and its parent folder must exist; moving between projects is not allowed. Covered by checkpoints. ${P}`),
  def("git_status", "read", 30_000, "Shows the GitHub sync state of a project: whether it is linked, the repo, branch and folder, the local changes since the last sync and whether GitHub has newer commits."),
  def("git_pull", "write", 60_000, "Pulls the linked branch from GitHub into the project when that is conflict-free. It never resolves conflicts: with conflicts nothing changes and the conflicting paths are returned for the user to resolve in the Studio. Covered by checkpoints."),
  def("git_push", "write", 300_000, "Commits the project's local changes with the given message and pushes them to the linked GitHub branch in one step. The user must confirm the push in the Studio and may edit the message; a denied push fails with rejected_by_user."),
  def("run_scenario", "read", 60_000, `Runs a scenario against the project's contract in the simulator, headless, and returns per block the contract status, balance, steps and emitted transactions, plus the final contract variables, the contract's map entries (k1, k2, value) and the ledger. Runs up to the last transaction's block plus extraBlocks (default 1). ${SCENARIO_FORMAT} ${P}`),
];

export function toolDef(name: string): ToolDef | undefined {
  return CATALOG.find((t) => t.name === name);
}
