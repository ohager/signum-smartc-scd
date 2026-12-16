# Scenario Editor table view (PR 1 of #50) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a Table | JSON switch to the `*.scenario.json` editor. The table shows a
scenario as rows with message pages, method names, account labels and descriptions, and
writes every edit back as a node-level change that keeps the rest of the file intact.

**Architecture:** Three pure modules work on the file text and are fully unit-tested:
- `scenario-doc.ts` reads the text into a view: the v3 scenario, the descriptions, the
  contract id.
- `scenario-edits.ts` maps `text → text` for each edit, using `jsonc-parser` `modify`, or
  text surgery for comments.
- `message-codec.ts` and `method-names.ts` hold the value logic.

React components render the view and call the edits through the Inspector's
`writeThrough`. One format addition (`accounts[].label`, optional `balance`) runs through
validation, the engine and the assistant catalog.

**Tech Stack:** Bun (`bun test`), React, TypeScript, `jsonc-parser`, `smartc-signum-simulator`
`utils`, the Studio i18n (`t()`, 9 locales), Astro docs.

**Spec:** `docs/superpowers/specs/2026-12-15-scenario-editor-design.md`

## Global Constraints

- Branch `feat/50-scenario-editor`. Never push to `main` or `development`.
- One write path: the table writes v3 only. v2 is read-only until **Convert to v3**.
- An edit changes only the node it concerns. Untouched numbers keep their spelling, and
  comments elsewhere survive.
- Opening a file writes nothing. Saving without edits gives an identical file.
- Amounts are written as NQT strings grouped by 4 digits from the right (`"6_0000_0000"`,
  `"2500_0000"`, `"0"`).
- Message cells are always stored as signed decimal strings in `messageArr`.
- Excluded method prefixes: `MAP_`, `ERROR_`, `STATUS_`, `TESTBED_`.
- All new UI strings go into all 9 locales (`apps/studio/src/i18n/locales/<locale>/simulator.json`,
  following `i18n/GLOSSARY.md`). After changing English, run
  `bun run --cwd apps/studio i18n:types`.
- UI writes go through `writeThrough(editor, edit, () => isFileLocked(file))`.
- Commits end with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.

## Review Focus

1. **A transaction with both `messageText` and `messageArr`**, or several message fields.
   The simulator lets `messageHex` win over `messageText`, and `messageText` win over
   `messageArr`. The table must show the message the contract actually reads (Task 2 test
   `messageOf follows the simulator's precedence`), and converting must remove the losing
   fields (Task 3 test `setMessageCell on a text message leaves only messageArr`).
2. **A file in JSON5-only syntax** (unquoted keys). It must open in the JSON view with the
   table disabled and never be rewritten (Task 1 test
   `readScenarioDoc refuses JSON5-only syntax`).
3. **Deleting or duplicating a row that has a description**, or that is first or last in
   the array. This must not leave a dangling comma or an orphaned comment (Task 4 tests
   `deleteTransaction removes its description` and `deleteTransaction of the last element
   keeps valid JSON`).
4. **A contract define whose value is negative or hex** (`#define WITHDRAW 0x10`). It must
   resolve against `messageArr` values written in decimal (Task 5 test
   `resolveMethod matches hex and negative defines`).
5. **An assistant edit or a JSON-view edit while the table is open.** The table must
   re-derive from the new text, and must refuse writes while the project is locked (Task 6
   step: manual check, plus `writeThrough` guard).

---

### Task 1: Format addition and the document reader

**Files:**
- Modify: `apps/studio/src/features/simulator/scenario/scenario.types.ts`
- Modify: `apps/studio/src/features/simulator/scenario/scenario-io.ts` (`v3Issues`)
- Modify: `apps/studio/src/features/simulator/engine/simulator-engine.ts` (pre-funding loop, ~line 87)
- Modify: `packages/assistant-protocol/src/catalog.ts` (`SCENARIO_FORMAT`) and its snapshot
  `packages/assistant-protocol/src/__snapshots__/version.test.ts.snap`
- Create: `apps/studio/src/features/simulator/scenario/scenario-doc.ts`
- Test: `apps/studio/src/features/simulator/scenario/scenario-io.test.ts`,
  `apps/studio/src/features/simulator/scenario/scenario-doc.test.ts`

**Interfaces:**
- Produces:
  - `ScenarioFile.accounts?: { id: Num; balance?: Num; label?: string }[]`
  - `export type DocRead = { ok: true; version: 2 | 3; scenario: ScenarioFile; descriptions: string[]; contractId: string | null } | { ok: false; reason: "syntax" | "invalid"; message: string }`
  - `export function readScenarioDoc(text: string): DocRead`
    - `scenario` is always v3 (upgraded when v2).
    - `descriptions[i]` belongs to `transactions[i]`, with `""` when there is none.
    - `contractId` comes from `resolveContractId`.
  - `export function transactionDescriptions(text: string): string[]`
  - `export function commentRangeAbove(text: string, i: number): { start: number; end: number } | null`
    gives the offsets of the run of `//` lines directly above `transactions[i]` (start of
    the first comment line, end of the last). Task 4 uses it.

- [ ] **Step 1: Write failing tests.**
  - In `scenario-io.test.ts`:
    - `v3 accepts accounts with a label and without a balance`:
      `{version:3, accounts:[{id:"600", label:"operator"}], transactions:[]}` gives
      `scenarioIssues(...)` = `[]`.
    - `v3 rejects a non-string label`: `label: 5` gives an `account` issue at `i: 0`.
  - In `scenario-doc.test.ts`:
    - `readScenarioDoc reads v3 with descriptions`: the text has `// Alice tips\n// twice`
      above `transactions[0]` and nothing above `[1]`, so
      `descriptions = ["Alice tips\ntwice", ""]`.
    - `readScenarioDoc ignores block comments and comments elsewhere`: `/* x */` above a
      transaction, or a comment above `"accounts"`, gives `""`.
    - `readScenarioDoc upgrades v2`: `version: 2`, and `scenario.transactions[0].blockheight === 0`
      for `block: 1`.
    - `readScenarioDoc refuses JSON5-only syntax`: `{version:3, transactions:[]}` gives
      `{ ok:false, reason:"syntax" }`.
    - `readScenarioDoc reports the first validation error`: a missing `recipient` gives
      `reason:"invalid"` and a non-empty `message`.
    - `commentRangeAbove` returns offsets whose slice is exactly the comment lines.
- [ ] **Step 2:** `bun test apps/studio/src/features/simulator/scenario`. Expected: the new
  tests FAIL.
- [ ] **Step 3: Implement.**
  - Types: as above.
  - `v3Issues`: an account needs a valid `id`. `balance` is optional but valid when
    present. `label` is optional and must be a string.
  - Engine: skip pre-funding for accounts without `balance`.
  - `readScenarioDoc`: parse with `jsonc-parser` `parseTree` (allowTrailingComma,
    comments allowed), with syntax errors giving `reason:"syntax"`. Then run
    `validateScenario(getNodeValue(root))`. Find descriptions with `createScanner` over the
    text between the previous element's end (or the `[`) and the element's offset.
- [ ] **Step 4: Catalog.** In `SCENARIO_FORMAT`, change the accounts shape to
  `[{ "id": "<account id>", "balance"?: "<NQT>", "label"?: "<name>" }]`. Update the snapshot
  with `bun test --update-snapshots packages/assistant-protocol`. Run `bun test packages/assistant-protocol`.
  Expected: PASS.
- [ ] **Step 5:** `bun test apps/studio/src/features/simulator`. Expected: PASS.
- [ ] **Step 6: Commit** `feat(studio): scenario account labels and a document reader for the table (#50)`.

### Task 2: Message and amount codecs

**Files:**
- Create: `apps/studio/src/features/simulator/scenario/message-codec.ts`
- Test: `apps/studio/src/features/simulator/scenario/message-codec.test.ts`

**Interfaces:**
- Consumes: `formatValue`, `encodeValue`, `decimalToBigInt`, `EncodeError` from
  `features/inspector/model/{decode,encode}.ts`; `utils` from `smartc-signum-simulator`.
- Produces:
  - `export type MessageKind = "none" | "arr" | "text" | "hex"`
  - `export interface MessageView { kind: MessageKind; longs: string[]; text?: string }`.
    `longs` holds signed decimals of the message the contract reads.
  - `export function messageOf(tx: ScenarioTx): MessageView`
  - `export function textToLongs(text: string): string[]` and
    `export function hexToLongs(hex: string): string[]`. Both convert through the
    simulator's `utils.string2hexstring` / `utils.hexstring2messagearray`, then
    `BigInt.asIntN(64, …)`.
  - `export type CellFormat = "dec" | "hex" | "text"`
  - `export function formatCell(value: string, format: CellFormat): string`
  - `export function parseCell(input: string, format: CellFormat): { ok: true; value: string } | { ok: false; error: EncodeError }`
    returns a signed decimal string.
  - `export function nqtToSigna(nqt: Num): string` and
    `export function signaToNqt(input: string): { ok: true; value: string } | { ok: false; error: EncodeError }`
    (the "fixed" codec, then grouped).
  - `export function groupNqt(nqt: bigint): string`

- [ ] **Step 1: Write failing tests.**
  - `messageOf follows the simulator's precedence`: a tx with both `messageText:"hi"` and
    `messageArr:["5"]` gives `kind:"text"`; with `messageHex` as well, it gives `kind:"hex"`.
  - `hexToLongs pads and decodes little-endian`: `"0100000000000000ff"` gives `["1","255"]`.
  - `textToLongs matches the simulator`: for `"hello world!"`, the
    `utils.messagearray2hexstring` of the result as unsigned bigints equals
    `utils.string2hexstring("hello world!")` padded to 16-char multiples.
  - `formatCell`:
    - `("-1","hex")` gives `"0xffffffffffffffff"`;
    - `("1819043176","text")` gives `"hell"`;
    - `("42","dec")` gives `"42"`.
  - `parseCell`:
    - `("0xff","hex")` gives `"255"`;
    - `("-5","dec")` gives `"-5"`;
    - `("abc","text")` gives `"6513249"`;
    - `("123456789","text")` gives `{ok:false,error:"tooLong"}`;
    - `("9223372036854775808","dec")` gives `outOfRange`.
  - `signaToNqt`:
    - `"6"` gives `"6_0000_0000"`;
    - `"0.25"` gives `"2500_0000"`;
    - `"0"` gives `"0"`;
    - `"1.123456789"` gives `tooManyDecimals`;
    - `"-1"` gives an error.
  - `nqtToSigna("2_2500_0000")` gives `"2.25"`.
- [ ] **Step 2:** Run `bun test apps/studio/src/features/simulator/scenario/message-codec.test.ts`.
  Expected: FAIL.
- [ ] **Step 3: Implement** the module. `dec` maps to the inspector's `long` format, `hex`
  to `hex`, and `text` to `string`.
- [ ] **Step 4:** Run the same command. Expected: PASS.
- [ ] **Step 5: Commit** `feat(studio): message and amount codecs for the scenario table (#50)`.

### Task 3: Transaction field edits

**Files:**
- Create: `apps/studio/src/features/simulator/scenario/scenario-edits.ts`
- Test: `apps/studio/src/features/simulator/scenario/scenario-edits.test.ts`

**Interfaces:**
- Consumes: `editDocument` (`features/inspector/model/jsonc.ts`), `readScenarioDoc`,
  `messageOf`, `textToLongs`, `hexToLongs`, `resolveContractId`, `normalizeId`.
- Produces. Every function is `(text: string, …) => string`, and none takes a v2 text:
  - `setBlock(text, i, block: number)` writes `blockheight: block - 1` as a number.
  - `setSender(text, i, id: string)` and `setAmount(text, i, nqt: string)`.
  - `setRecipient(text, i, id: string)`: when the edit would leave several recipients and
    there is no `contractId`, it also writes `contractId` = the id resolved before the edit.
  - `setMessageCell(text, i, cell: number, value: string | "")`:
    - it first converts a text or hex message to `messageArr` and deletes
      `messageText` / `messageHex`;
    - a gap is filled with `"0"`;
    - `""` on the last element pops it, and on another element writes `"0"`.
  - `setMessageText(text, i, value: string)`
  - `messageToLongs(text, i)`
  - `addMessage(text, i)` writes `messageArr: []`.
  - `removePage(text, i, page: number)` deletes elements `page*4 … page*4+3`.

- [ ] **Step 1: Write failing tests.** The fixture is a v3 text with a top comment, a
  comment above each of two transactions, `"amount": "6_0000_0000"` and
  `"messageArr": ["1", "600"]`. For every edit, assert two things:
  (a) `readScenarioDoc(result)` is ok and has the new value;
  (b) every line not containing the edited field is unchanged (compare the line sets
  minus the edited line).
  Named tests:
  - `setBlock writes blockheight block-1`
  - `setAmount keeps the other transaction's amount spelling`
  - `setMessageCell fills a gap with 0`: cell 5 on `["1","600"]` gives
    `["1","600","0","0","0","7"]`.
  - `clearing the last cell pops it`
  - `setMessageCell on a text message leaves only messageArr`: the result has no
    `messageText`, and its longs equal `textToLongs` with the edited cell.
  - `setMessageCell on a hex message keeps the other cells' values`
  - `removePage deletes four elements`
  - `setRecipient to another account writes contractId`: both txs go to `"1"`; setting
    tx 1 to `"700"` gives `contractId: "1"`.
  - `setRecipient keeps an existing contractId`
- [ ] **Step 2:** Run `bun test apps/studio/src/features/simulator/scenario/scenario-edits.test.ts`.
  Expected: FAIL.
- [ ] **Step 3: Implement** with `editDocument` on `["transactions", i, <field>]`. Deleting
  a field is `editDocument(text, path, undefined)`.
- [ ] **Step 4:** Run the same command. Expected: PASS.
- [ ] **Step 5: Commit** `feat(studio): node-level transaction edits for the scenario table (#50)`.

### Task 4: Row, description, account and v2 edits

**Files:**
- Modify: `apps/studio/src/features/simulator/scenario/scenario-edits.ts`
- Test: `apps/studio/src/features/simulator/scenario/scenario-edits.test.ts`

**Interfaces:**
- Consumes: `commentRangeAbove` (Task 1), `upgradeScenario` (`scenario-v3.ts`).
- Produces:
  - `addTransaction(text, after: number | null)` copies `blockheight`, `sender` and
    `recipient` from `after`, with `amount: "0"`. With `null`, it appends to an empty list
    using recipient = the resolved contract id or `"999"` and sender = creator or `"555"`.
  - `duplicateTransaction(text, i)` inserts the copy at `i + 1`, without the description.
  - `deleteTransaction(text, i)`
  - `setDescription(text, i, description: string)`
  - `setAccount(text, id: string, patch: { label?: string | null; balance?: string | null })`:
    it creates the entry when missing, and `null` removes the field.
  - `removeAccount(text, id: string)`
  - `setContractId(text, id: string | null)`
  - `convertToV3(text)`

- [ ] **Step 1: Write failing tests.**
  - `deleteTransaction removes its description`: the comment lines above tx 0 are gone,
    and tx 1's comment stays.
  - `deleteTransaction of the last element keeps valid JSON`: no dangling comma, and
    `readScenarioDoc` is ok. Also test it for the first element and the only element.
  - `duplicateTransaction copies the object without its comment`
  - `addTransaction into an empty list`
  - `setDescription`:
    - replaces, adds (indented like the object) and clears (removes the lines), with
      multi-line text becoming several `//` lines;
    - it is a round trip with `transactionDescriptions`.
  - `setAccount adds a label to an existing account and creates a new one`;
    `setAccount(…, {balance:null})` removes `balance`.
  - `convertToV3 keeps comments and runs the same`:
    - the fixture is a v2 text with comments above transactions and above `accounts`;
    - afterwards every comment line is still present, `version` is `3`, and
      `readScenarioDoc(result).scenario` deep-equals the upgraded v2 scenario.
- [ ] **Step 2:** Run the edits test file. Expected: the new tests FAIL.
- [ ] **Step 3: Implement.**
  - Comment and element removal is text surgery on the offsets from `parseTree` and
    `commentRangeAbove`. The deleted range runs from the start of the description's first
    line (or the element's line) to the end of the element, with the separating comma
    handled for first, middle and last positions.
  - `convertToV3` uses one `editDocument` per transaction plus `version`.
- [ ] **Step 4:** Run the same command. Expected: PASS.
- [ ] **Step 5: Commit** `feat(studio): row, description, account and v2 conversion edits (#50)`.

### Task 5: Method names from the contract

**Files:**
- Create: `apps/studio/src/features/simulator/scenario/method-names.ts`
- Test: `apps/studio/src/features/simulator/scenario/method-names.test.ts`

**Interfaces:**
- Consumes: `scanSymbols` (`features/smartc-editor/language/symbol-scanner.ts`), which
  gives `macros: { name; params?; value?; line }[]`.
- Produces:
  - `export interface MethodDefine { name: string; value: string /* signed decimal */; line: number }`
  - `export function methodDefines(source: string): MethodDefine[]` keeps macros with no
    params whose value is an integer literal (decimal, negative, `0x…`), in source order.
  - `export function resolveMethod(value: string, defines: MethodDefine[]): { name: string; others: string[] } | null`
  - `export function methodChoices(defines: MethodDefine[]): MethodDefine[]` filters out
    the excluded prefixes.

- [ ] **Step 1: Write failing tests.**
  - `resolveMethod unique`: `#define WITHDRAW 1` with `"1"` gives `{name:"WITHDRAW", others:[]}`.
  - `resolveMethod prefers unprefixed`: `#define MAP_TIPS 1` + `#define WITHDRAW 1` gives
    `WITHDRAW`.
  - `resolveMethod with only prefixed matches`: `#define MAP_TIPS 1` alone gives `MAP_TIPS`.
  - `resolveMethod several candidates`: `A 2` + `B 2` gives `{name:"A", others:["B"]}`.
  - `resolveMethod matches hex and negative defines`: `0x10` with `"16"`, and `-3` with `"-3"`.
  - `resolveMethod no match` gives `null`.
  - `methodDefines skips function-like macros and non-literals`:
    `#define F(x) x`, `#define S "abc"` and `#define E (1+2)` are all skipped.
  - `methodChoices drops prefixed defines`.
- [ ] **Step 2:** Run `bun test apps/studio/src/features/simulator/scenario/method-names.test.ts`.
  Expected: FAIL.
- [ ] **Step 3: Implement.**
- [ ] **Step 4:** Run the same command. Expected: PASS.
- [ ] **Step 5: Commit** `feat(studio): resolve scenario method codes to contract defines (#50)`.

### Task 6: The table UI and the view switch

**Files:**
- Create: `apps/studio/src/features/simulator/scenario/use-contract-source.ts`
- Create: `apps/studio/src/features/simulator/scenario/ui/scenario-table.tsx`
- Create: `apps/studio/src/features/simulator/scenario/ui/message-grid.tsx`
- Create: `apps/studio/src/features/simulator/scenario/ui/accounts-strip.tsx`
- Modify: `apps/studio/src/features/simulator/scenario/scenario-editor.tsx`
- Modify: `apps/studio/src/i18n/locales/*/simulator.json` (9 locales) and run `i18n:types`

**Interfaces:**
- Consumes: everything above; `writeThrough` (`features/inspector/ui/write-through.ts`);
  `isFileLocked` (`features/assistant/lock.ts`); `contractOfProject`; the Inspector
  editor's view switch (`features/inspector/ui/inspector-editor.tsx`) as the pattern.
- Produces:
  - `useContractSource(projectId: string | null): string | null`. This is the project's
    contract text, re-read when that file changes; follow how `useProjectFacts` subscribes
    to the file system.
  - `ScenarioTable(props: { doc: Extract<DocRead, { ok: true }>; write: (edit: (text: string) => string) => void; contractSource: string | null })`.
    It is read-only when `doc.version === 2` and shows the **Convert to v3** banner
    (`write(convertToV3)`).
  - `MessageGrid(props: { tx: ScenarioTx; index: number; readOnly: boolean; defines: MethodDefine[]; write: … })`.
    Cell formats are component state, keyed by `index:cell`. "+ Page" only adds empty
    cells to the view.
  - `AccountsStrip(props: { scenario: ScenarioFile; contractId: string | null; readOnly: boolean; write: … })`

- [ ] **Step 1: Editor switch.**
  - `view` state is `"table" | "json"`, initialised to `"table"` when `readScenarioDoc(text).ok`.
  - The Table button is disabled with the reason in its `title`: the syntax message, or
    the first validation error.
  - Simulate stays visible in both views.
  - The table derives from `editor.text` on each render (`useMemo`).
  - `write = (edit) => writeThrough(editor, edit, () => isFileLocked(file))` inside
    `try/catch → toast.error`.
- [ ] **Step 2: Table.**
  - Columns are Block, Sender, Recipient, Amount (SIGNA), Message and Description, as in
    the spec's table.
  - Ids show as `600 · operator`. The creator and the resolved contract get implicit
    translated labels unless `accounts[].label` overrides them.
  - Inputs commit on blur or Enter. Invalid input is marked on the cell (`aria-invalid`
    plus the error text in the title) and not written.
  - Row actions are add, duplicate and delete. An empty list shows "+ Transaction".
- [ ] **Step 3: Grid.**
  - Pages are rows of 4 cells, with a per-cell dec/hex/text toggle.
  - The method cell (page 0, cell 0) shows the resolved name, with the others in its
    tooltip, and has a dropdown of `methodChoices`.
  - `messageText` rows show a text field plus "→ longs".
  - No message shows "+ Message".
- [ ] **Step 4: Strings.**
  - Add English strings under `simulator.scenario.table.*`, then the other 8 locales.
  - Run `bun run --cwd apps/studio i18n:types` and `bun test apps/studio/src/i18n`.
    Expected: PASS, with no missing keys.
- [ ] **Step 5: Type check and full tests.** Run `bunx tsc --noEmit -p apps/studio` and
  `bun test`. Expected: no errors, all PASS.
- [ ] **Step 6: Manual check in the running Studio** (the `run` skill). Use the Tip Jar
  example:
  - the table shows 4 rows, and the last has method `1` resolved to the contract's define
    name;
  - editing an amount saves, and the JSON view shows only that line changed;
  - add a `//` comment in the JSON view, then switch to the table: it is the description;
  - a v2 file shows read-only with the banner, and Convert keeps its comments;
  - while the assistant holds the project, an edit is refused with the lock toast.
- [ ] **Step 7: Commit** `feat(studio): table view for scenario files (#50)`.

### Task 7: Docs

**Files:**
- Modify: `apps/docs/src/content/docs/guides/simulating.md` and its 8 translations
  (`de, es, fr, it, pt-br, ru, uk, zh-cn`)

- [ ] **Step 1:**
  - Add a "Table view" section: the switch, rows, the message grid with formats, method
    names, account labels (`accounts[].label`, optional `balance`), descriptions from `//`
    comments, JSON5-only syntax staying in the JSON view, and v2 conversion.
  - Update the format snippet's `accounts` entry.
  - Translate the section into the 8 languages.
- [ ] **Step 2:** Run `bun test apps/docs`. Expected: PASS (the locale checks in
  `apps/docs/src/lib/locales.test.ts`).
- [ ] **Step 3: Commit** `docs: the scenario table view (#50)`.

After merge: the catalog text changed in Task 1, so the `@smartc-studio/mcp` relay needs a
release alongside, as with #49.
