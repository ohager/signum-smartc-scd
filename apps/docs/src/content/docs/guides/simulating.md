---
title: Simulating & debugging
description: Step through your contract on a simulated chain with scenarios and breakpoints — and inspect contracts that are already deployed.
---

## What this is for

Watching your contract work: run it block by block on a pretend blockchain, stop at
any line, look at every variable, and see what it sends. And, once it's deployed,
looking at the real contract on the chain.

## How it works

- Your contract runs in an **invented Signum chain** inside the browser. Nothing
  happens on the real network.
- A **scenario** supplies the transactions that poke it: who sends what, in which
  block.
- **Blocks only exist when you forge them**; that is what **⛏ Next block** does. Each
  block delivers the transactions scheduled for it, and the contract runs.
- **Breakpoints** stop the contract at a line; **Step** advances one source line.

## Open the simulator

Click **Simulate** in the workflow rail. Pick a scenario from the **Scenario** list at
the top. A project without a scenario offers two ways in: **Create the first
scenario**, or **Step through the built-in default**, a single activation
transaction, which is enough to watch the contract start.

**+ New** creates another scenario for this contract.

## Write a scenario

A scenario is a `.scenario.json` file. Its transactions use the simulator's own format, so the same file also runs in a test (see below).

```json
{
  "version": 3,
  "accounts": [
    { "id": "1001", "balance": "100_0000_0000", "label": "alice" },
    { "id": "555", "balance": "100_0000_0000" }
  ],
  "transactions": [
    { "blockheight": 0, "sender": "1001", "recipient": "1", "amount": "2_2500_0000" },
    { "blockheight": 1, "sender": "555", "recipient": "1", "amount": "2500_0000", "messageArr": ["1"] }
  ]
}
```

| Field          | Meaning                                                                                      |
| -------------- | -------------------------------------------------------------------------------------------- |
| `transactions` | What happens: `blockheight` (from 0), `sender`, `recipient`, `amount`                        |
| `messageArr`   | Optional: the message as numbers, e.g. `["2", "100"]` for method 2 with the argument 100     |
| `messageText`  | Optional: a text message                                                                     |
| `messageHex`   | Optional: the message as hex, 8 bytes per number, least significant byte first               |
| `txid`         | Optional: a fixed transaction id; random if omitted                                          |
| `accounts`     | Optional: starting balances in planck (1 SIGNA = `1_0000_0000`), so no balance goes negative. A `label` names the account in the table; without `balance` it only names it |
| `creator`      | Optional: the account that deploys the contract; `555` if omitted                            |
| `contractId`   | Optional: the contract's id (see below)                                                      |
| `initializers` | Optional: values for the contract's `TESTBED_` defines, as in tests                          |

Numbers are written as strings, and `_` separators are allowed. The editor checks the file as you type and won't simulate a scenario it can't read; **Simulate** in the scenario editor's toolbar runs it.

The contract gets the id in `contractId`, otherwise the `recipient` all transactions share, otherwise `999`. If transactions go to different recipients, such as a payment to another account, set `contractId`. Files in the older format (`"version": 2`, with `block` counting from 1) still load.

`initializers` follow the testbed's rules: a JSON number is a number, a string is text of at most 8 characters. Account ids are often too large for a JSON number; write them as a string ending in `n`, such as `"12345678901234567890n"`.

### Edit it as a table

The scenario editor opens a scenario as a table; **JSON** in its toolbar shows the file itself, **Table** goes back.

- One row per transaction: block (counted from 1, as in the simulator), sender, recipient, amount in SIGNA, message, and a **?** for the description: hover over it to read the whole text, click it to edit it.
- The message shows as pages of four numbers, the way the contract reads it. Click `dec` above a cell to show it as `hex` or `text`; what you type is read in that format. The first number shows the method's name from the contract's `#define`s, and the arrow next to it picks a method.
- A `label` in `accounts` names an account wherever its id appears; the creator and the contract are named for you. An account with a `label` and no `balance` gets no starting balance.
- `//` comment lines directly above a transaction are its description; editing the description rewrites those lines.
- Every change is saved at once and touches only what you changed: comments, spacing and how numbers are written stay as they are.

The table reads JSON with comments. A file that uses other JSON5 syntax, such as keys without quotes, opens in the JSON view. A file in the older format (`"version": 2`) is shown read-only; **Convert to v3** rewrites it in the current format and keeps its comments.

### Use the same file in a test

Import the scenario in a test and hand its transactions to the testbed:

```ts
import scenario from "./tip-jar.scenario.json";

const testbed = new SimulatorTestbed()
  .loadContract(ContractCode)
  .runScenario(scenario.transactions);
```

The testbed numbers contracts from `1`, so a scenario for a test like this sends to `"recipient": "1"`. With `loadContract(code, { contractId: 999n })`, use `"999"`.

## Run and step

| Control              | What it does                                                         |
| -------------------- | -------------------------------------------------------------------- |
| **▶ Start / Continue** | Runs until a breakpoint or until the round is over                 |
| **Step**             | Advances one source line                                             |
| **Step instruction** | Advances one AT instruction (in the `asm` view)                      |
| **⛏ Next block**     | Forges the next block and delivers its transactions                  |
| **⟳ Reset**          | Starts the scenario over                                             |

The toolbar shows the current block, the status (**ready**, **running**,
**stopped**, **finished** or **error**), the steps taken and the current line. When a
round is over, forge the next block and press **▶ Start** again to run it.

Switch between **source** and **asm** to follow the contract in SmartC or in the
compiled AT assembly.

### Breakpoints

Click a line number to set or remove a breakpoint. The **Breakpoints** panel lists
them.

## Look inside

**Contract Status** on the right has these tabs:

- **Variables**: every contract variable and its current value. Struct fields appear
  as `struct_field`. **show internals** adds the compiler's helper variables.
- **Registers**: the AT registers A and B.
- **Maps**: the contract's map entries, grouped by `key1`, each `key2` with its
  value. It includes what the running block has written so far; a value a step
  changes flashes.
- **Watch**: only the variables you pick.
- **Emitted**: the transactions the contract sent, with recipient and amount.

**Ledger Status** shows the simulated chain: every account with its balance (including
the contract and the fees paid) and every transaction so far. Payments the contract
sends arrive with the next block.

The pop-out button opens a **live debug dashboard** in a separate tab, handy on a
second screen.

:::tip
A test can hand its transactions to the simulator: select the test in the test editor
and click **Simulate**. See [Testing](/guides/testing/#step-through-what-a-test-did).
:::

## Inspect a deployed contract

Once a contract is on the chain, the **inspector** shows its live state. Create an
**Inspect Smart Contract(s)** project (or add an **Inspection watchlist** file) and
click **Add contract**: enter its id and pick the network (Mainnet, Testnet, a local
testnet, the node your wallet uses, or a custom node).

For each contract the inspector shows:

- **Overview**: name, description, creator, balance, status (running, stopped,
  finished, frozen or dead), code hash, creation block and minimum activation;
- **Data stack**: the raw memory, slot by slot, with every interpretation of a value;
- **Maps**: the contract's map entries, by `key1`.

A **Label Map** (`.labels.json`) gives the raw slots their variable names and formats.
After deploying from the Studio, **Inspect** on the success message opens the new
contract with labels generated from your source.
