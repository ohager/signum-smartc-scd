# Docs: Sandbox, contract calls, privacy — design

Follow-up to `2026-11-28-user-documentation-design.md`. Same site, same
conventions (guides open with "What this is for" and the model, then tasks).

## Intent

The docs went live and work. The owner wants three more topics covered and the
docs easier to find from the Studio:

1. Using the **Signum Sandbox** (local mock chain) with the Studio.
2. **Calling a deployed contract's methods**: the Studio has no feature for it,
   so the guide teaches the two ways the owner chose.
3. Large-contract deploy: say clearly that the Studio's host never receives or
   logs the passphrase.
4. A **privacy policy**: we collect nothing.
5. Docs more visible in the home page hero.

## Facts the content rests on (checked)

- **Sandbox** (github.com/signum-network/signum-sandbox, v0.3.1): installed with
  `curl -fsSL …/install.sh | sh` (macOS/Linux) or `irm …/install.ps1 | iex`
  (Windows), started with `signum-sandbox`, UI and API on
  `http://localhost:6876/`, network name `Signum-LOCAL-MOCK`. The console has
  Accounts (create, passphrase shown), Forge (button + auto), Send drawer with
  contract recipients (activation hint, **Arguments** editor: Integer, Address,
  Boolean, Short text ≤ 8 bytes, shows the hex), Contracts tab with an inspector.
  `signum-sandbox reset` empties the chain.
- **XT Wallet** accepts a custom node: Settings → Networks → Add Network Node
  (Name, Network Node URL, "It's a test network"). Ticked, the node counts as
  `Signum-TESTNET`, so the Studio's **Connect to Testnet** works against it.
- **Studio**: inspector network picker has **Local testnet** =
  `http://localhost:6876`; deploy and the deployment counter use the wallet's
  node, so they follow the sandbox automatically.
- **signumjs 3.3.4**: `ledger.contract.callContractMethod({ contractId,
  methodId, methodArgs, amountPlanck, feePlanck, senderPublicKey,
  senderPrivateKey? })`. Without a private key it returns
  `{ unsignedTransactionBytes }` for XT Wallet's `confirm()`. The first 8-byte
  block of the message is `methodId`, the same layout as the Sandbox's
  Arguments editor (`generateMethodCall`).
- **Large-contract deploy** (`large-contract-deployment.tsx`) posts the
  passphrase from the browser straight to the **Signum node the wallet is
  connected to** (`createATProgram`, the node signs). It never reaches the
  Studio's host, isn't stored, isn't logged by the Studio, and is cleared after.
  The node does receive it; the docs say so and advise a trusted node.
- **What leaves the browser today**: Google Fonts (both apps), Signum nodes the
  user picks, GitHub API (only with sync), the local relay (localhost), and
  YouTube thumbnails if the home page lists videos (none today). No analytics,
  no cookies. Projects live in IndexedDB, the GitHub token and settings in
  localStorage.

## Decisions (owner)

- Contract calls: **signumjs code** and the **Sandbox UI**. No wallet-UI or
  simulator path.
- Fonts: **self-host** Exo 2, Orbitron, JetBrains Mono in both apps, so no third
  party sees a visit except the host and the services the user chooses.
- Privacy contact: **GitHub issues**, no email.
- Large contracts: recommend deploying through a **local node** as the safest
  option.
- Favicon: already identical in both apps; add a real `/favicon.ico` for the
  Studio (the SPA rewrite answers it with HTML today).
- Hero: a **link line under the buttons** ("New here? Read the quick start ·
  Documentation ↗"), and a **Docs** icon button in the compact band.

## Design

- **New guide `guides/sandbox`** (after Simulating, before Deploying): what it is
  for (a real chain, no cost, blocks on demand) and how it differs from the
  simulator; install/start/stop/reset; connect XT Wallet to it; fund an account
  (create in the Sandbox, forge, import the passphrase into XT); deploy from the
  Studio; inspect via **Local testnet**; forge to make the contract run.
- **New guide `guides/calling-contracts`** (after Deploying): the model (a call
  is a transaction: activation amount + message, first 8 bytes = method code,
  then arguments, 8 bytes each), using the Tip Jar's `WITHDRAW`. Task 1: the
  Sandbox's Send drawer with Arguments. Task 2: signumjs, two variants — signed
  by XT Wallet (`unsignedTransactionBytes` → `confirm`) for real networks, and a
  sandbox-only script with a private key. Then check the effect in the inspector.
- **Deploying › Large contracts**: rewrite the passphrase paragraph with the
  facts above; keep the danger aside. The safest option (owner): run your own
  local Signum node, connect the wallet to it and deploy through it, so the
  passphrase never leaves your machine.
- **New page `privacy`** (docs root, in the Reference sidebar group): one
  policy for Studio and docs. No accounts, analytics, cookies or tracking; what
  stays in the browser; what contacts which third party and why (host Vercel,
  Signum nodes, GitHub, local relay, YouTube thumbnails when shown); passphrase
  handling; contact via GitHub issues; date of last change.
- **Studio**: hero link line + band Docs button (i18n, 9 locales); a small
  footer line on the home page (Documentation · Privacy); `DOCS_PAGES` gains
  `guides/sandbox`, `guides/calling-contracts` and `privacy` (the existing
  "every listed page is linked" test keeps it honest; the two guides get linked
  from the inspector's Local testnet help or the deploy help where they fit).
- **Fonts**: `@fontsource` packages imported in both apps; Google Fonts links and
  `@import` removed. Look must not change.

## Left to the builder

- Exact wording and order inside pages; where in the Studio the two new guides
  are linked; whether fontsource variable or static packages are used.
