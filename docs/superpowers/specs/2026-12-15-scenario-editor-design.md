# Scenario Editor: a table view for `*.scenario.json` (#50)

## Intent

Scenario files are hard to read and to write by hand. Messages are lists of longs
(`messageArr`, since v3) or, in older files, little-endian hex. A method code is just a number,
and two swapped header arguments go unnoticed until a run behaves oddly. A batch of 120 ids
means writing the list with a script.

The user wants a **Scenario Editor**: a table view of a scenario next to the raw JSON. It
shows a scenario so you can understand it without decoding anything in your head, lets you
edit it there, and writes the file back without losing anything the user wrote by hand
(comments included).

## Goals

- A **Table | JSON** switch in the scenario file editor, like the Label Map and Inspector
  editors. The table is the default view for a file it can read.
- One row per transaction: block, sender, recipient, amount (shown in SIGNA, stored in NQT),
  message.
- Messages as a grid of pages (4 longs each). Each cell can be shown as decimal, hex or text.
  Negative values are allowed.
- The method code (`message[0]`) is shown by its `#define` name from the project's contract,
  and a dropdown picks a method.
- Account labels (`accounts[].label`) are shown wherever an id appears.
- `//` comments above a transaction become the row's description and survive edits.
- Opening a file changes nothing. Saving without edits gives an identical file. An edit
  changes only the node it concerns.
- v2 files show in the table read-only, with a **Convert to v3** button.
- Later (PR 2): the batch helper, bulk rows, and ▶ Run with results inline.

## Non-goals

- `expect` checks. They don't exist in the format yet, so they're a separate issue.
- Editing JSON5-only syntax (unquoted keys, single quotes, hex number literals). Files that
  use it open in the JSON view only. See "Readable files".
- Remembering a cell's display format in the file. It's view state only.
- Writing v2 from the table. There is one write path, and it's v3.
- Multiple contracts. A project has exactly one, decided in #49.

## Anti-goals

- The table rewriting a file it doesn't fully understand: reordering keys, dropping comments,
  or normalising numbers the user didn't touch.
- A table that disagrees with the simulator. What the table shows as a message must be
  exactly what the contract reads.

## Approaches considered

1. **Table and JSON as two views of one text buffer, with node-level edits through
   `jsonc-parser`.** Chosen. This is the Label Map and Inspector pattern (`writeThrough`,
   `editDocument`). Comments and formatting survive because only the edited node is
   rewritten.
2. **Parse to a model and re-serialise on save.** Rejected: it deletes comments and
   reformats the file, which breaks the "identical file" acceptance.
3. **A separate side file for editor metadata** (labels, descriptions). Rejected: the
   scenario stops being self-contained, and tests import only the scenario.

v2 handling was the user's choice: the table is read-only for v2, with a button that
converts the file to v3. The other options were writing v2 back (two write paths) and not
showing v2 in the table at all (misses the acceptance).

Delivery was the user's choice: **two PRs**.
- **PR 1:** table, page grid, method names, account labels, comments, v2 conversion.
- **PR 2:** batch helper, bulk rows, ▶ Run with results inline.

## Design (PR 1)

### Where it lives

`ScenarioEditor` (`features/simulator/scenario/scenario-editor.tsx`) gets the Inspector's
view switch (`ToolbarButton`s "Table" / "JSON"). Both views work on the same
`useFollowedFile` buffer. The table derives everything from the current text on each
change, so edits from the JSON view, the assistant or another tab show up at once. Every
table edit goes through `writeThrough(editor, edit, () => isFileLocked(file))`. That means
it saves immediately and is refused while the assistant holds the project.

The **Simulate** button stays in the toolbar for both views.

### Readable files

The table is enabled when all three of these hold:

1. `jsonc-parser` parses the text with no errors (comments and trailing commas are fine);
2. `validateScenario` accepts the parsed value;
3. the version is 3, or 2 (read-only).

Otherwise the editor opens in the JSON view. The Table button is disabled, with the reason
in its tooltip (syntax not supported by the table, or the first validation error). This
matches the Inspector, which never rewrites a file it can't read.

### Rows

One row per element of `transactions`, in file order. The table doesn't sort, because file
order is the order the simulator submits within a block.

| Column | Shows | Edits as |
|---|---|---|
| Block | `blockheight + 1`, the numbering the Simulate page and `run_scenario` use | number ≥ 1, written as `blockheight` (number) |
| Sender | id and label | id, or picked from known accounts |
| Recipient | id and label; the resolved contract id shows as "contract" | same as sender |
| Amount | SIGNA with up to 8 decimals | SIGNA input, written as an NQT string grouped like the examples (`"6_0000_0000"`) |
| Message | see below | see below |
| Description | the comment lines above the transaction | free text |

- Row actions: add a row (after the selected row, copying its block, sender and recipient),
  duplicate a row, delete a row. Deleting a row also deletes its description comment.
- Numbers the user didn't edit keep their original spelling. An edit writes only the field
  that was edited.
- An empty `transactions` list shows a single "+ Transaction" action.
- Inputs are checked before anything is written. Invalid input (not a number, out of
  range, text over 8 bytes) is marked on the cell and not saved, so a table edit can't
  produce an invalid file.
- Recipient (builder's call): if an edit would leave transactions with different
  recipients and the file has no `contractId`, the same edit also writes `contractId` with
  the contract id that was resolved before the edit. Without this the file would become
  invalid with `ambiguousRecipient`. The Accounts strip shows `contractId` and lets you
  edit it.

### Message grid

- `messageArr`: pages of 4 cells. The last page is shown padded with empty cells, and
  padding isn't written. Editing a cell writes that array element. A trailing empty cell
  stays absent. A gap before a filled cell is written as `"0"`. "+ Page" appends 4 cells to
  the view. "Remove page" deletes that page's elements.
- `messageText`: one text field. A "→ longs" action converts it to `messageArr`, with the
  same bytes the simulator would produce.
- `messageHex`: shown decoded as longs in the same grid, little-endian with 8 bytes per
  long, zero-padded at the end. The first cell edit converts the whole field to
  `messageArr`, with the same values for every untouched cell.
- No message: a "+ Message" action starts an empty `messageArr`.
- Cell display is decimal (signed 64-bit), hex or text (up to 8 chars). The toggle is per
  cell and view state only. Input parses in the cell's current format, and the stored value
  is always a decimal string. Encoding and decoding reuse the Inspector's
  `formatValue` / `encodeValue` (`features/inspector/model/decode.ts`, `encode.ts`) where they
  fit.

### Method names

- Source: the project's contract (`contractOfProject`), with `#define`s read by
  `features/smartc-editor/language/symbol-scanner.ts`. Only defines whose value is an
  integer literal (decimal or hex) count.
- The method cell is `message[0]` of the first page, and only when the transaction has a
  message.
- Resolution: take all defines with that value. Drop the ones prefixed `MAP_`, `ERROR_`,
  `STATUS_`, or `TESTBED_` if any others remain. If exactly one is left, show its name.
  If several are left, show the first by source order and list the others in a tooltip. If
  none match, show the number.
- The dropdown lists the defines with the excluded prefixes filtered out, as `NAME = value`.
  Picking one writes its value.
- The names follow the contract text, so an edit in the contract updates them.

### Accounts and labels

- Format change: v3 `accounts[]` entries get an optional `label` (string), and `balance`
  becomes optional. An entry can exist only to name an account. A missing balance means no
  pre-funding.
- An "Accounts" strip above the table lists `creator`, the contract (resolved id), and each
  `accounts[]` entry with id, label and balance. Labels and balances are editable there,
  and accounts can be added or removed.
- Implicit labels: the creator shows as "creator" and the contract as "contract", unless an
  `accounts[]` label says otherwise.
- Wherever an id appears (sender, recipient, accounts), it shows as `600 · operator`.
- Ripple effects:
  - validation (`v3Issues`): accept `label` and a missing `balance`;
  - the engine's pre-funding skips entries with no balance;
  - the assistant catalog's `SCENARIO_FORMAT` gets one line about `label`. This changes
    the catalog hash, so the `@smartc-studio/mcp` relay needs a release alongside (same
    constraint as #49);
  - `scenario-check.ts` follows validation.

### Descriptions (comments)

- A transaction's description is the run of `//` line comments directly above its object
  inside the `transactions` array, after the previous element's comma. They're found with
  `jsonc-parser`'s scanner. The text is the comment without `//` and one leading space.
  Several lines join with newlines.
- `/* */` block comments, and comments anywhere else, are left alone and not shown.
- Editing a description replaces exactly those comment lines with `// <line>`, indented
  like the object. Clearing it removes them.

### v2 files

- The table shows the upgraded view: what `upgradeScenario` produces, so block, recipient
  `999` and messages match what the simulator runs. All inputs are disabled.
- A banner explains the file is v2 and offers **Convert to v3**. Conversion edits node by
  node: `version` → 3, and each transaction object is replaced by its upgraded form. The
  comments between elements and around top-level keys stay. The result has to pass
  `validateScenario` as v3 and simulate identically. `messageHex` stays `messageHex`;
  `upgradeScenario` keeps it, and the grid converts it on first edit.

### Strings, docs, tests

- **Strings:** all new UI strings go into all 9 locales, following `i18n/GLOSSARY.md`.
- **Docs:** `guides/simulating.md` (9 languages) gets a "Table view" section covering the
  switch, the grid, method names, labels, descriptions and v2 conversion. The format
  reference gets `accounts[].label` and the optional `balance`.
- **Tests** (vitest, next to the modules):
  - round trip: parse and render the model, change nothing, and the text is identical,
    including for a file full of comments;
  - each edit (cell, amount, block, sender, description, add, duplicate, delete, page
    add/remove, account label) changes only its node, and the comments elsewhere survive;
  - `messageHex` and `messageText` convert to `messageArr` with the bytes the simulator
    would read (checked against the simulator's own parsing);
  - cell codecs: negative decimals, hex, 8-char text, and out-of-range input rejected;
  - method resolution: unique match, ambiguity with prefixed defines, several candidates,
    no match;
  - v2 conversion keeps comments and runs the same blocks as before (reuse
    `same-results.test.ts`'s approach);
  - validation: `label` accepted, `balance` optional, engine pre-funding skips accounts
    with no balance.

## PR 2 (outline, designed in detail when PR 1 is merged)

- **Batch helper:** paste ids (newline, comma or space separated) into a row. They fill the
  pages after the first, 4 per page and zero-padded. Optionally the count is written into a
  chosen cell of the first page. Acceptance: a header page plus 30 id pages from one paste.
- **Bulk rows:** duplicate a row N times, with one chosen field incrementing (a message
  cell, the amount, or the block).
- **▶ Run inline:** run the scenario in the table. The per-block loop of `run_scenario`
  moves into a shared function that the assistant tool and the table both call. Each block
  shows its status, steps, SIGNA, and emitted transactions (recipient, amount, decoded
  pages), and the final map values show at the end.

## Left to the builder

- Module layout (for example `scenario-doc.ts` for parse, locate and edit,
  `scenario-table.tsx`, `message-grid.tsx`, `method-names.ts`) and component structure.
- Exact layout and styling, within the design language (`2026-09-18-design-language-design.md`)
  and the existing table and toolbar components.
- Keyboard navigation inside the grid. Tab moves cell to cell at minimum.
- Exact wording of strings and of the v2 banner.
- Where the selected row and the cell formats live (component state is fine).
