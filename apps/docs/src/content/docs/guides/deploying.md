---
title: Deploying
description: Deploy your contract to Testnet or Mainnet and watch it go live.
---

## What this is for

Publishing your contract to the Signum blockchain so that real accounts can use it,
first on Testnet to try it for free, then on Mainnet.

## How it works

- **Deploying is a transaction.** Your wallet signs a transaction that carries the
  compiled contract. Once it's included in a block, the contract exists on the chain
  with its own account id.
- **A deployed contract can't be changed or deleted.** To fix a bug you deploy a new
  contract. Test thoroughly first, and always try it on Testnet.
- **It costs a fee.** The fee depends on the size of the contract. The deploy page
  shows the minimum.
- **Your wallet signs, the Studio never sees your keys.** The Studio prepares the
  transaction and the XT Wallet browser extension asks you to confirm it.

## Connect a wallet

Click **Connect Wallet** at the bottom left of the sidebar and choose **Connect to
Testnet** or **Connect to Mainnet**. XT Wallet must be set to a node of the same
network; if it isn't, the Studio says which network it expected. Once connected, the
sidebar shows your account and balance.

## Deploy

Open the deploy page with **Deploy** in the workflow rail (or **Deploy** in the `.asm`
editor). It compiles the contract and shows:

1. **Contract Summary**: the code size and the **minimum fee** for deploying.
2. **Deploy by reference** (see below): choose **Full deploy** for a new contract.
3. **Parameters**, if the contract has any (see below).
4. **Deployment Settings**:
   - **Activation Amount (SIGNA)**: taken from `#program activationAmount`.
   - **Transaction Fee (SIGNA)**: at least the minimum shown.
   - **Deadline (minutes)**: how long the network may take to include the
     transaction, at most 1440.

Click **Deploy Contract**. The Studio goes through **Preparing Transaction**, **Wallet
Confirmation** (confirm in XT Wallet), **Broadcasting** and **Deployed**. The success
message shows the transaction id, a link to the explorer and **Inspect**, which opens
the new contract in the [inspector](/guides/simulating/#inspect-a-deployed-contract).

The contract goes live once its transaction is in a block, usually within a few
minutes. The workflow rail's **Deploy** step shows how many deployments of this code
exist on the network and how many are yours.

## Parameters

Some contracts take values at deployment: an owner, a fee, the id of another
contract. They are written into the contract's data stack when it's deployed, so the
same code can be deployed many times with different settings.

To make a variable a deploy parameter, mark its slot as a parameter in the contract's
**Label Map** (`param: true`). The deploy page then shows a field for each one, in the
format the Label Map gives it (a number, an address, a short text of up to 8 bytes,
and so on), with a preview of the resulting data stack.

:::caution
Code at the top level of a contract runs on its first activation and can overwrite a
parameter. The Studio warns you when that happens ("Overwritten by line … on first
activation") and asks you to confirm.
:::

## Deploy by reference

Once a contract's code is on the chain, more instances of the same code can be
deployed **by reference**: only the data is sent, so it's much cheaper. The Studio
looks for existing deployments of this exact code (connect XT Wallet so it can ask
the node) and lists them as candidates. Choose **By reference** and pick the original.
Activation amount and memory pages come from the original.

## Large contracts

- Up to **8 KiB**, a contract is deployed through XT Wallet as described above.
- Between **8 and 10 KiB**, XT Wallet can't sign it. The Studio then offers a
  **Large Contract Deployment** that signs with your account passphrase instead.
- Above **10 KiB** (10240 bytes), a contract can't be deployed at all. Make it smaller.

### Where your passphrase goes

The Studio runs entirely in your browser. For a large contract, it sends your
passphrase **from your browser directly to the Signum node your wallet is connected
to**, which signs and broadcasts the transaction. The passphrase:

- **never reaches the Studio's host.** The host only serves the Studio's files; it
  never sees, receives or logs your passphrase or anything else you type;
- isn't stored anywhere, and is cleared from the page's memory afterwards;
- does reach that node, because the node does the signing. Use a node you trust.

**The safest way is your own node.** Run a Signum node on your own computer, point
XT Wallet at it (as described for the [Sandbox](/guides/sandbox/#connect-xt-wallet-to-the-sandbox),
without ticking "test network" for Mainnet), and deploy through it: the passphrase then
never leaves your machine.

:::danger
Entering a passphrase in any web page is a risk. Prefer keeping contracts below
8 KiB, deploy large contracts through your own node, and use a dedicated account
that holds only what the deployment needs.
:::

## Mainnet

Mainnet uses real SIGNA. Before deploying there:

- all tests pass and the linter shows no warnings;
- you've run the contract through its scenarios in the simulator;
- you've deployed it to **Testnet** and used it there the way real users will;
- the activation amount covers the worst case
  ([Writing code](/guides/writing-code/#size-the-activation-amount)).
