# Scenario format v3: one file for the simulator and the testbed (#49)

## Intent

The Studio simulator (`*.scenario.json` v2, `run_scenario`) and unit tests
(`signum-smartc-testbed`) both run transactions against a contract on the same engine
(`smartc-signum-simulator`'s `SimNode`), but describe them in two incompatible shapes.
A scenario written for one can't be used by the other, and the v2 format forces messages
into little-endian hex.

The user wants **one scenario file, usable in Studio by the simulator and by tests at the
same time**, with readable messages. The testbed underneath already accepts plain JSON
transactions in the simulator's own format, so the fix is to make the scenario file use
that format; the `signum-smartc-testbed` package does not change.

## Verified facts this rests on

- `SimulatorTestbed.runScenario(txs)` does `JSON.stringify` (bigint → string) and hands the
  string to `SimNode.appendScenario`, which parses it with `utils.parseTransactionObj`:
  numbers may be strings (with `_` separators, decimal or `0x`), `blockheight` string or
  number, `messageArr` elements strings, `messageText` / `messageHex` strings. So
  `testbed.runScenario(json.transactions)` works on a parsed JSON file as is.
- Field names there are the simulator's `TransactionObj`: `txid`, `sender`, `recipient`,
  `amount`, `blockheight` (0-based), `messageArr`, `messageText`, `messageHex`, `tokens`.
- Default contract ids differ: `SimulatorTestbed.loadContract` numbers contracts from **1**;
  the Studio engine (`SimNode.loadSmartContract` without an id) uses **999**.
- Default creator is **555** in both.
- Testbed initializers: `#define TESTBED_<name> <value>` lines injected into the source
  before compiling; string values are quoted and limited to 8 characters.

## Goals

- A v3 `*.scenario.json` whose `transactions` are the simulator's native list; the same
  file runs in the Studio simulator / `run_scenario` and in a Studio test via
  `testbed.runScenario(scenario.transactions)`, with the same results.
- Readable messages via `messageArr` (list of longs as strings).
- Optional `initializers` honoured by the simulator.
- v2 files keep working.

## Non-goals

- Several contracts in one simulation: a project has exactly one contract (decided).
- `expect` checks and map dumps in `run_scenario` output: follow-up issues.
- Any change to the `signum-smartc-testbed` package.
- The table editor (#50); it builds on this format.

## Anti-goals

- Requiring metadata a test doesn't need: everything except `version` and
  `transactions` is optional.
- A test helper that only exists inside Studio: tests use the plain testbed API.

## Approaches considered

1. **v3 = the simulator's native transaction list plus optional Studio extras** — chosen.
   Tests pass the list straight to the testbed; no helper, no package release.
2. **Keep the v2 shape and translate for tests** — rejected: needs a helper somewhere
   (testbed release, or a Studio-only module, or a copied file per project).
3. **Bare array as the whole file** — rejected: leaves no room for the optional extras or
   for #50's account labels.

## Design

### The v3 file

```json5
{
  "version": 3,
  // all optional:
  "creator": "555",                 // default 555
  "contractId": "1",                // see "Contract id" below
  "accounts": [{ "id": "600", "balance": "1000_0000_0000" }], // pre-funding for the ledger view
  "initializers": { "owner": "600", "label": "abc" },        // #define TESTBED_<name>
  // required:
  "transactions": [
    { "blockheight": 1, "sender": "600", "recipient": "1", "amount": "6_0000_0000",
      "messageArr": ["1000", "100001", "0"] },
    { "blockheight": 2, "sender": "600", "recipient": "1", "amount": "1_0000_0000",
      "messageText": "hello" }
  ]
}
```

- `transactions[]` fields and their parsing are exactly the simulator's (`txid`, `sender`,
  `recipient`, `amount`, `blockheight`, `messageArr`, `messageText`, `messageHex`,
  `tokens`). `recipient` and `blockheight` are required on every transaction (the testbed
  and simulator need them; there is no "the contract" shortcut in v3).
- JSON5 comments stay allowed (as in v2, parsed with the existing JSON5 path).
- Using it in a Studio test:
  ```ts
  import scenario from "./tip-jar.scenario.json";
  const testbed = new SimulatorTestbed().loadContract(Contract, { initializers: … }).runScenario(scenario.transactions);
  ```

### Contract id

The simulator loads the project's contract at:

1. `contractId` when given;
2. otherwise the recipient shared by all transactions;
3. otherwise (no transactions) 999.

If transactions have different recipients and no `contractId` is given, the file is
invalid with a message asking for `contractId` (my call: a transaction to another account
is legal, so guessing from the first one could silently pick the wrong id).

This lets the same file match a test that uses `loadContract(code)` (recipient `"1"`) or
`loadContract(code, { contractId: 999n })` (recipient `"999"`).

### Initializers

`initializers` (values string or number-as-string) are injected into the contract source
as `#define TESTBED_<name> <value>` lines before the simulator compiles it, with the
testbed's rules (strings quoted, at most 8 characters, otherwise a validation error). The
injection happens only for the simulation; the user's `.smart.c` file is untouched.

### v2 compatibility

A v2 file is converted when loaded, never rewritten on disk:

- `block` → `blockheight: block - 1`
- `recipient` = 999 (the id v2 always used)
- `message` → `messageText`, `txId` → `txid`, `messageHex` unchanged
- `creator`, `accounts` carried over.

Conversion happens once, where a scenario is parsed (`parseScenario` returns v3), so every
consumer downstream (the engine, `run_scenario`'s "last transaction's block + extraBlocks"
calculation, the Simulate page) works on v3 only. The raw editor keeps showing the file as
written.

### Studio changes

- **Types and validation:** a v3 type next to v2; `validateScenario`/`scenarioIssues`
  (raw editor) and `checkScenarioText` (assistant `write_file` check) accept both versions
  and report v3 problems with per-field messages (missing `recipient`/`blockheight`,
  ambiguous recipients, invalid initializer, unparsable number).
- **Engine:** `ScSimulatorEngine` takes the (converted) v3 file: loads the contract at the
  resolved id with the injected initializers, pre-funds `accounts`, submits
  `transactions` to `SimNode` unchanged. Debugging, breakpoints, ledger, emitted
  transactions behave as today.
- **`run_scenario`:** reads v2 and v3; output shape unchanged.
- **New files:** `defaultScenario()` and the Tip Jar example's `tip-jar.scenario.json`
  become v3 (my call: new users should see the readable format).
- **Tests can import JSON:** the test runner serves `.json` project files to `import …
  from "./x.json"` / `require`, as the parsed object (default export). The project snapshot
  includes `*.json` files for this. Monaco's test-file typing gets an ambient
  `declare module "*.json"` (default export `any`) so the import doesn't show an error.
- **Assistant catalog:** the `SCENARIO_FORMAT` text in
  `packages/assistant-protocol/src/catalog.ts` describes v3 (and that v2 still loads).
  Constraint: this changes the tool catalog hash, so the `@smartc-studio/mcp` relay needs
  a release alongside, or connected relays report "catalog differs".
- **Strings:** new validation messages in all 9 locales.
- **Docs:** `guides/simulating.md` (9 languages) documents v3, `messageArr`, contract id,
  initializers, and using the file in a test; `guides/testing.md` gets a short "Use a
  scenario file" note.

### Proof of "same results"

An integration test in `apps/studio` runs one v3 file (the Tip Jar scenario) through
`ScSimulatorEngine` and through `SimulatorTestbed` with the same contract and compares the
outcome: contract memory values and map entries after the last block, and the emitted
transactions (recipient, amount).

## Left to the builder

- Module layout (e.g. a `scenario-v3.ts` with types, conversion and contract-id
  resolution), function names.
- Exact wording of validation messages.
- How numbers are normalised internally (strings throughout is fine).
- Follow-up issues to open after merge: `run_scenario` map output; `expect` checks. Note
  on #49 that several contracts are out by design (one contract per project).
