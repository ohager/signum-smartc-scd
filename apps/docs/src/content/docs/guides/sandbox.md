---
title: Signum Sandbox
description: "Run a real Signum chain on your own computer: deploy and call contracts for free, with blocks on demand."
---

## What this is for

The [Signum Sandbox](https://github.com/signum-network/signum-sandbox) is a complete
Signum node that runs on your own computer, on a private chain of its own. Nothing on
it is worth anything, so you can deploy, call and break contracts as often as you
like, and you decide when the next block is made.

Use it between the simulator and Testnet:

| | Simulator | Sandbox | Testnet |
|---|---|---|---|
| Runs | in the Studio | on your computer | on the public test network |
| Blocks | a click per block | a click per block, or automatic | about every 4 minutes |
| SIGNA | made up in the scenario | forged by you, as much as you need | from a faucet |
| Is a real node | no | yes: real transactions, real API | yes |

The simulator is the place to step through code. The Sandbox is the place to check
that the contract behaves on a real node, with real transactions, a real wallet and
the real deploy flow, without waiting for blocks or asking a faucet for SIGNA.

## How it works

- **A mock network.** The Sandbox's node calls its network `Signum-LOCAL-MOCK` and
  talks to no other node. Its chain lives on your computer only.
- **You forge the blocks.** The Sandbox's console has a **Forge** button that makes
  the next block at once, and an **auto** switch that keeps forging at an interval.
  Every block pays its forger 10,000 SIGNA, which is how your accounts get funds.
- **The Studio sees it as a testnet node.** It answers on `http://localhost:6876`,
  the address the Studio's inspector calls **Local testnet**. Your wallet connects to
  it like to any other node.

## Install and start it

On macOS and Linux:

```bash
curl -fsSL https://github.com/signum-network/signum-sandbox/releases/latest/download/install.sh | sh
```

On Windows, in PowerShell:

```powershell
irm https://github.com/signum-network/signum-sandbox/releases/latest/download/install.ps1 | iex
```

Then start it:

```bash
signum-sandbox
```

It answers with `Sandbox started successfully — open http://localhost:6876/`. Open
that address to reach the Sandbox's own UI and console. It brings its own Java and
needs no administrator rights.

| Command | Does |
|---|---|
| `signum-sandbox` | starts the chain in the background |
| `signum-sandbox stop` | stops it |
| `signum-sandbox status` | shows the version and what the node says |
| `signum-sandbox reset` | deletes the chain and starts from empty |
| `signum-sandbox update` | moves to the newest release |

The node keeps running when you close the terminal, but not past a logout or a
reboot; run `signum-sandbox` again after one. The
[Sandbox README](https://github.com/signum-network/signum-sandbox#readme) has the
details.

## Make an account with funds

1. In the Sandbox console, open **Accounts** and click **Create account**. The
   Sandbox shows the new account's passphrase.
2. Choose the account as the forger and click **Forge**. The block's reward makes
   it rich.

:::caution
Sandbox passphrases are kept in plain text in your browser, on purpose: they guard
nothing. Never use a Sandbox account, or its passphrase, anywhere else, and never
bring a real passphrase into the Sandbox.
:::

## Connect XT Wallet to the Sandbox

The Studio deploys through [XT Wallet](/guides/deploying/#connect-a-wallet), so XT
has to know the Sandbox's node:

1. In XT Wallet, open **Settings** → **Networks**.
2. Under **Add Network Node**, enter a **Name** (for example `Sandbox`), the
   **Network Node URL** `http://localhost:6876`, and tick **It's a test network**.
3. Select the new node as XT's network.
4. Import the Sandbox account into XT with **Import Account** and its passphrase.

Because the node is marked as a test network, the Studio treats it as Testnet: click
**Connect Wallet** → **Connect to Testnet** in the Studio, and the sidebar shows the
Sandbox account and its balance.

:::tip
Your browser may ask whether the Studio may reach devices on your local network the
first time it talks to `localhost`. Allow it, or the Studio can't see the Sandbox.
:::

## Deploy to the Sandbox

Deploy exactly as described in [Deploying](/guides/deploying/#deploy): the deploy
page uses the node your wallet is connected to, which is now the Sandbox.

After **Broadcasting**, the deploy transaction waits for a block. On the Sandbox,
that block comes when you make it: click **Forge** in the Sandbox console (or turn
on **auto**). The contract then appears in the console's **Contracts** tab, and the
workflow rail's **Deploy** step counts the deployment.

## Watch the contract

Two places show a contract on the Sandbox:

- **The Studio's inspector.** Click **Inspect** on the deploy success message, or add
  the contract to a watchlist with the network **Local testnet**. You get the Label
  Map, so the data stack shows your variable names. See
  [Inspect a deployed contract](/guides/simulating/#inspect-a-deployed-contract).
- **The Sandbox's Contracts tab.** Open a contract there for its memory, maps and
  activity, refreshed with every block.

A contract only runs when a transaction with at least its activation amount reaches
it, and only when a block is forged. So after sending something to it, forge a
block, then another one, and look again.

## Call the contract

The Sandbox's **Send** drawer can send a contract its activation amount plus
arguments, without writing any code. See
[Calling contracts](/guides/calling-contracts/#from-the-sandbox).

## Start over

`signum-sandbox reset` deletes the chain: accounts' balances, contracts and
transactions are gone, and the next start begins with an empty chain. The accounts' passphrases
stay in your browser and in XT, so forge a block to fund them again.
