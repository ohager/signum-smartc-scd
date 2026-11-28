---
title: Glossary
description: The terms used in SmartC Studio and these docs.
---

**Account** — An identity on the blockchain with an id (`S-…`, on Testnet `TS-…`) and
a balance. Controlled by a passphrase, or, for a contract, by its code.

**Activation amount** — The minimum a transaction must carry to make a contract run.
It pays for running the code. Set with `#program activationAmount`.

**AT (Automated Transaction)** — Signum's name for a smart contract, and for the
virtual machine (CIYAM AT) that runs it.

**Assembly** — The compiled form of a contract, in AT instructions. The `.asm` file.

**Block** — A batch of transactions added to the chain, roughly every four minutes on
Signum. In the simulator, blocks exist only when you forge them.

**Breakpoint** — A line where the simulator stops so you can look at the contract's
state.

**Code hash** — A fingerprint of a contract's compiled code. Contracts with the same
code have the same code hash.

**Compile** — Turn SmartC source into assembly.

**Contract** — See *smart contract*.

**Creator** — The account that deployed a contract.

**Data stack** — A contract's memory: its variables, slot by slot.

**Deploy** — Publish a contract to the blockchain.

**Deploy parameter** — A value written into a contract's memory when it's deployed,
such as an owner. Marked in the Label Map.

**Fee** — What a transaction costs the sender, paid to the network.

**Forge** — Produce a block. In the simulator: **⛏ Next block**.

**Gas** — Informal name for the cost of running a contract, counted in steps.

**Inspector** — The part of the Studio that shows the live state of deployed
contracts.

**Label Map** — A `.labels.json` file that names a contract's memory slots and map
keys and gives them formats.

**Ledger** — The record of accounts, balances and transactions; in the simulator, the
simulated one.

**Lint** — Automatic checks for known weak spots in code that compiles.

**Mainnet** — The Signum network where SIGNA have real value.

**Map** — A contract's key/key/value storage, readable from outside.

**Message** — Data attached to a transaction. For contracts usually a method code and
arguments.

**Method code** — The number at the start of a message that tells the contract what
to do.

**Passphrase** — The secret words that control an account.

**Planck** — The smallest unit of SIGNA: 1 SIGNA = 100 000 000 planck.

**Round** — One run of a contract, from waking up to finishing or stopping. Also: a
batch of work by the AI assistant.

**Scenario** — A list of transactions for the simulator (`.scenario.json`).

**SIGNA** — The currency of Signum.

**Signum** — The blockchain SmartC contracts run on.

**Simulator** — The part of the Studio that runs a contract on a pretend chain.

**Smart contract** — A program that lives on the blockchain in an account of its own
and runs when transactions reach it.

**SmartC** — The C-like language Signum contracts are written in.

**Step** — The unit of execution cost: 1 per instruction, 10 per API call.

**Testbed** — The library tests use to run a contract on a simulated chain
(`signum-smartc-testbed`).

**Testnet** — A Signum network for trying things out; its SIGNA are free and worth
nothing.

**Transaction** — A transfer of SIGNA, tokens or a message from one account to another.

**Wallet** — Software that keeps your passphrase and signs transactions. The Studio
works with XT Wallet.

**Watchlist** — An `.inspect.json` file listing deployed contracts for the inspector.
