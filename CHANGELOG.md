# Changelog

## 0.7.1-beta.1 — 2026-12-16

### Highlights

- **Import from GitHub in New Project** — the New Project dialog has a fourth
  type, **Import from GitHub**, with the same steps as the home page's import:
  repo, branch, folder or initialize. No starter file is created, so the
  repo's contract is the project's contract. The name is prefilled from the
  folder or repo, and a name you type is kept.
- **Change the GitHub token** — a linked project's Git menu has a new
  **GitHub token…** entry to add or change the token. The token dialog notes
  that for an organization repo the organization must be the token's resource
  owner, and may have to approve it. See the
  [GitHub sync guide](https://docs.smartc-studio.signum-network.dev/guides/github-sync/).
- **Assistant** — a 403 from GitHub on an assistant git call is now reported
  as `git_forbidden`, with a hint that retrying or pulling does not help and
  that the token needs _Contents: read and write_. A rejected or denied token
  on an assistant push, pull or status shows the same **Change token** toast as
  your own sync. No relay update is needed.

### Fixes

- In the scenario table, the description column is gone: each row starts with
  a **?** that shows the whole description in a tooltip and opens a dialog to
  edit it on click. Long descriptions are no longer cut off.
- The simulator's scenario picker follows the theme, fits the toolbar and
  shows file names without the `.scenario.json` suffix. The toolbar buttons
  no longer overflow into the picker when space runs short.

## 0.7.0-beta.1 — 2026-12-16

### Highlights

- **Scenario format v3** — one `*.scenario.json` now runs in the simulator, in
  `run_scenario` and in a test: `import scenario from "./x.scenario.json"` and
  pass `scenario.transactions` to the testbed's `runScenario`. Transactions use
  the simulator's own format (`blockheight` from 0, `recipient`, `messageArr` /
  `messageText` / `messageHex`). Optional `contractId`, `accounts` (now with a
  `label` and an optional `balance`) and `initializers` for `TESTBED_` defines.
  v2 files keep working and are upgraded when loaded. Tests can now import any
  `.json` file. See the
  [simulating](https://docs.smartc-studio.signum-network.dev/guides/simulating/)
  and [testing](https://docs.smartc-studio.signum-network.dev/guides/testing/)
  guides.
- **Edit scenarios as a table** — a scenario file opens in a table, with one row
  per transaction: block, sender, recipient, amount in SIGNA, message and
  description. Messages are edited in a grid of longs shown as dec, hex or text,
  and `message[0]` shows the method name from the contract's `#define`s, with a
  dropdown to pick one. `//` comments above a transaction become its
  description. Edits change only their own lines and keep your formatting. A
  v2 file opens read-only with **Convert to v3**. The JSON view is still one
  click away.
- **Run all tests** — the rail's Test cell opens a new Tests page that runs
  every test file in the project and lists each file's results. Click a failing
  test to open its file at that test. The Test cell now counts the whole
  project.
- **Gas on demand** — the gas analysis no longer runs on every keystroke, so
  lint markers on large contracts appear at once. It runs on **Compile** and
  on the new **Check gas** button, and any edit clears the result.
- **Assistant** — `run_scenario` now also reports the contract's map entries
  after the run, and the tool descriptions cover scenario v3. Update the relay
  with `npx @smartc-studio/mcp@latest`.

### Fixes

- A transaction in the first block of a scenario no longer moves its amount
  again on every block the simulator forges. The cause lies in
  `smartc-signum-simulator`, so tests that use `signum-smartc-testbed` with a
  `blockheight: 0` transaction are still affected.
- Gas analysis no longer fails with "Maximum call stack size exceeded" (shown
  as a compile error) on contracts with long loops, and it is faster.
- `run_tests` no longer runs an outdated copy of a `.ts` file that the
  assistant changed after its editor was closed.
- In the left sidebar only the project tree scrolls. The header and the
  Projects actions stay in view.
- The assistant's "changed" dot in the file tree sits right after the file
  name, where it no longer covers the `⋮` menu, and has a tooltip.

## 0.6.0-beta.1 — 2026-11-29

### Highlights

- **Beta** — SmartC Studio leaves alpha. The badge next to the Studio's name,
  the README and the docs now say beta.
- **Self-hosting** — run the Studio on your own machine with
  `npx @smartc-studio/studio`, or as a container from
  `ghcr.io/ohager/smartc-studio`. Both serve it at `http://localhost:6880`; your
  projects stay in the browser. See the new
  [self-hosting guide](https://docs.smartc-studio.signum-network.dev/guides/self-hosting/),
  in all nine languages.
- **Projects kept safer** — on the first save, the Studio asks the browser to
  keep its storage. Without that, a browser may clear the projects on its own
  when the disk runs low. Chrome and Edge decide silently; Firefox asks once.

## 0.6.0-alpha.3 — 2026-11-28

### Highlights

- **Docs in nine languages** — the [documentation](https://docs.smartc-studio.signum-network.dev)
  now speaks the Studio's languages: English, Deutsch, Português (Brasil),
  Français, Español, Italiano, Українська, Русский and 简体中文. Every link from
  the Studio opens the docs in the language you chose in the Studio.
- **Maps in the simulator** — a Maps tab in the simulator's inspector panel lists
  the contract's map entries grouped by `key1`, including the running block's
  unsaved writes; a value a step changes flashes.
- **A README for newcomers** — what SmartC Studio is and where to start, in plain
  words. Contributing and development guides moved to `CONTRIBUTING.md` and
  `DEVELOPMENT.md`.

## 0.6.0-alpha.2 — 2026-11-28

### Highlights

- **More docs** — new guides for the [Signum Sandbox](https://docs.smartc-studio.signum-network.dev/guides/sandbox/)
  (a local chain for free deploys and calls) and for
  [calling deployed contracts](https://docs.smartc-studio.signum-network.dev/guides/calling-contracts/)
  (from the Sandbox or with signumjs), a Resources page, and a clear account of
  where your passphrase goes when deploying a large contract (never to the
  Studio's host; safest through your own node).
- **Privacy** — a [privacy policy](https://docs.smartc-studio.signum-network.dev/privacy/):
  no accounts, analytics, cookies or tracking. Fonts are now bundled, so no font
  service sees your visit.
- **Docs from the home page** — a quick start / documentation line in the hero,
  a Documentation button once you have projects, and a footer with the privacy
  policy. The Learn rail moved into the docs. After a deploy, "How to call it"
  opens the new guide.

### Fixes

- `/favicon.ico` is a real icon instead of the page's HTML.

## 0.6.0-alpha.1 — 2026-11-28

### Highlights

- **Documentation** — SmartC Studio has its own docs at
  https://docs.smartc-studio.signum-network.dev: a quick start that takes a
  contract from writing to Testnet in 15 minutes, guides for every part of the
  Studio, Signum & AT concepts for developers, and a primer for newcomers. The
  docs wear the same climates as the Studio and follow the one you're using.
- **Help where you need it** — the `?` in the editor, tests, simulator and deploy
  page shows how the area works and opens its guide on click. The New Project,
  Connect assistant and GitHub dialogs link their guides, and on the home page
  How it works and the Learn rail lead into the docs.
- **Start with an example** — New Project → "Start with an example (Tip Jar)"
  creates a small, commented contract with tests and a scenario — the one the
  quick start walks through.

### Fixes

- The simulator no longer reports contracts with a `void catch()` handler as
  "error · ERR …": that value is the handler's address, not a fault.

## 0.5.0-alpha.1 — 2026-11-28

### Highlights

- **Edit Markdown files** — `.md` files open in the editor with Markdown
  highlighting and word wrap. Create them with New File; upload, ZIP and
  folder import accept them too.
- **GitHub sync** — import a contract folder from a GitHub repo, link a project
  to one, pull changes (with per-file conflict choices and Undo pull), and
  commit and push from the project menu. A status badge shows whether you are
  in sync, and the badge tooltip, the project menu and the home card show the
  linked repo, branch and folder (with Open on GitHub). The token stays in your
  browser. See the [guide](https://docs.smartc-studio.signum-network.dev/guides/github-sync/).
- **More for the AI assistant** — the assistant can create, delete, move and
  rename folders and files inside a project, write scenarios (invalid ones are
  refused) and run them in the simulator, and check, pull and push GitHub sync.
  Every push needs your confirmation in a dialog where you can edit the commit
  message; conflicts and the token stay yours. Restore undoes folder changes
  and pulls, including the GitHub link. See the
  [assistant guide](https://docs.smartc-studio.signum-network.dev/guides/ai-assistant/).
- **Relay 0.2.0 required** — this Studio and `@smartc-studio/mcp` 0.2.0 speak
  assistant protocol version 2 and only work together: an older relay is
  refused with a hint to update. Update with `npx @smartc-studio/mcp@latest`
  (the signum-smartc plugin picks it up via `/plugin`).

## 0.4.0-alpha.3 — 2026-11-27

### Highlights

- **See when the agent is working** — the assistant icon at the top right
  pulses green while the agent works, and its tooltip says "… is working".
  It counts as working while it holds a project (the same round that locks the
  editor), while a call runs, and for a few seconds after its last call, so
  read-only steps such as compiling or running tests show too. With reduced
  motion enabled only the colour changes.

## 0.4.0-alpha.2 — 2026-11-27

### Highlights

- **One-command setup for Claude Code** — the Connect dialog's Quick Start now
  installs the [signum-smartc plugin](https://github.com/ohager/signum-smartc-skill):
  `claude plugin install signum-smartc --marketplace ohager/signum-smartc-skill`
  brings the SmartC skill and the relay together, and `/plugin` keeps both up
  to date. With a custom port or a self-hosted Studio the dialog keeps the
  manual steps. Codex and other agents are unchanged.
- The SmartC skill (1.1.0) now tells the agent to use Studio's compile, lint,
  gas and test tools whenever Studio is connected.

### Docs

- [Setup guide](https://docs.smartc-studio.signum-network.dev/guides/ai-assistant/): the plugin route, a fallback for older
  Claude Code versions, and a note for native Windows (`cmd /c npx …`).

## 0.4.0-alpha.1 — 2026-11-26

A coding agent can now work on your contracts inside Studio, and contracts can be
deployed by reference. Still **experimental**: projects live in your browser's
storage, so export them as zip regularly.

### Highlights

- **AI Assistant** — let Claude Code, Codex or another MCP agent work on your
  projects. See the [setup guide](https://docs.smartc-studio.signum-network.dev/guides/ai-assistant/).
  - **Quick start in Studio** — the assistant icon at the top right opens the
    Connect dialog with copyable setup steps for Claude Code, Codex and other
    agents: register the relay, install the SmartC skill, restart. The commands
    are filled in for your port.
  - The agent can read and edit files, compile, lint, analyse gas and run tests.
    It has no access to wallets, accounts, networks or deployment.
  - Every agent round is checkpointed and locks its project. Take over at any
    moment, follow the changes live, see gutter markers, browse the activity
    feed, and restore a round with one click (and undo the restore).
- **`@smartc-studio/mcp`** — the local MCP relay between your agent and Studio,
  started by the agent itself (`npx -y @smartc-studio/mcp`).
- **Gas analysis and lint in the editor** — worst-case gas against
  `activationAmount`, and checks for missing sender checks, unbounded loops,
  missing `default:` and `catch`, pragma drift and more. They work without an
  agent and are translated into all nine languages.
- **Carbon contracts** — deploy a contract by reference: it reuses the code of
  an existing deployment and brings only its own data stack, at a fraction of
  the cost.
  - The deploy page offers **deploy by reference** when a contract with your
    code hash already exists on the network, and a **parameter form** with a
    data stack preview for deploy parameters.
  - From the inspector, create a **new instance** of any watched contract, even
    without its source.
  - Label Map slots can be marked as deploy parameters; Studio warns when
    top-level code overwrites one.
- **Import completion in the test editor** — relative imports suggest the
  project's folders, test helpers and contracts (`../contract.smart.c?raw`),
  and imported helpers are fully typed before the first run.
- **Inspector network picker** — Mainnet, Testnet, Local testnet, the wallet's
  node or a custom node, with the node URL always visible and the choice
  remembered.

### Fixes

- Tests in a subfolder (`tests/`) run against the whole project, so
  `../contract.smart.c?raw` is found.
- Every file editor follows changes made elsewhere (another tab, the assistant).
- Amount fields can no longer crash the deploy page; a running deploy stays on
  screen.
- An activation amount below the measured gas no longer blocks compiling.
- A replayed test with a long name no longer squeezes the simulator's toolbar
  buttons on top of each other.

## 0.3.0-alpha.1 — 2026-09-30

Studio can look at contracts that are already on chain. Still **experimental**:
projects live in your browser's storage, so export them as zip regularly.

### Highlights

- **Contract Inspector** — read a deployed contract's state by meaning instead of
  by slot index. It is read-only: it sends no transactions and needs no wallet.
  - **Watchlists** (`*.inspect.json`) list the contracts to inspect, each with
    its network (mainnet or testnet). Add contracts by id, by creator or by
    code hash.
  - **Data stack** with labelled slots, a detail view per slot, and values shown
    as number, fixed-point, hex, address, text, bool or enum.
  - **Contract maps** grouped by `key1`, either a fixed key or a pattern, with
    labelled keys and values.
  - **Label Maps** (`*.labels.json`) give slots, map keys and values their names
    and formats. Generate one from a `.smart.c`, or write it by hand in the
    inspector or the editor. A Label Map applies to every contract whose code
    hash it lists, in any project of the workspace. Regenerating it keeps your
    own entries and comments.
  - **Inspect after deploying** — one click after a deployment adds the new
    contract to the project's watchlist and opens it.
- **Inspection-only folders** — a folder that holds only inspection files works
  as a project of its own, without the workflow rail.
- **Editor support for the new files** — completion, hover and diagnostics for
  watchlists and Label Maps. Both are JSON with comments.

## 0.2.0-alpha.1 — 2026-09-29

Studio speaks your language, and gets a face of its own. Still **experimental**:
projects live in your browser's storage, so export them as zip regularly.

### Highlights

- **Nine languages** — English, Deutsch, Português (Brasil), Français, Español,
  Italiano, Українська, Русский and 简体中文, including the editor documentation in
  hover, completion and signature help. Pick one in the sidebar footer; Studio
  starts in your browser's language when it has it. Compiler, assembler and
  test-runner messages stay English.
- **The Register mark** — a new logo, an S spelled by the cells of a memory map,
  in the colours of your climate: favicon, sidebar, home page and a loading
  splash that builds the S while Studio starts.
- **Low-level API in the editor** — `#include APIFunctions` / `fixedAPIFunctions`
  functions (`Get_A1`, `Send_To_Address_In_B`, …) get completion, hover and
  signature help, including which register slots they read and write.
- **Consistent chrome** — the sidebar edge and the panel dividers share one resize
  grip; every scrollbar is thin and tinted with the climate's accent, Monaco's too.

### Fixes

- A test file opened by URL gets its theme.
- The home page says when the screen is too small for Studio.
- Numbers are formatted in the chosen language; byte counts keep their thousands
  separator.
- If the app fails to load (offline, or a tab left open across a deploy), Studio
  says so and offers a reload instead of showing the splash forever.
- Switching language never loses the last keystrokes of an unsaved edit.

## 0.1.0-alpha.1 — 2026-09-27

First public, **experimental** release of Signum SmartC Studio. Expect rough edges and
breaking changes; projects live in your browser's storage, so export them as zip regularly.

### Highlights

- **Projects & files** — nested folders, drag & drop, rename, zip import/export, recently
  opened files, a home page with project overview and learning content.
- **SmartC editor** — dedicated Monaco language with diagnostics, completion, hover,
  signature help and document symbols, backed by the SmartC compiler.
- **Assembly view** — compiled output, contract summary and machine-image details.
- **Simulator & debugger** — scenarios (JSON5), step/step-into, breakpoints, variables,
  registers, watches, ledger and emitted transactions, live pop-out dashboard.
- **Test runner** — `.test.ts` files with vitest-style `describe`/`it`, in-editor gutter
  status, run/debug a single test, inline value traces, and recorded runs turned into
  debuggable scenarios.
- **Workflow rail** — shows how the contract stands from compile through test,
  simulate and deploy.
- **Deploy** — wallet connection and contract deployment, including large contracts.
- **Themes** — four climates (nexus, dawn, solaris, terminal).
