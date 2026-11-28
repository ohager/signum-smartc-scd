---
title: Calling contracts
description: "Send a deployed contract a method call: from the Signum Sandbox's console, or from JavaScript with signumjs."
---

## What this is for

Once a contract is deployed, people and programs use it by sending it transactions.
This guide shows how to call a contract's methods: by hand from the
[Signum Sandbox](/guides/sandbox/), and from your own JavaScript or TypeScript with
[signumjs](https://github.com/signum-network/signumjs). The examples use the Tip Jar
from the [quick start](/quick-start/).

## How it works

A contract has no functions you can call directly. A "method call" is an ordinary
transaction to the contract's account:

- **The amount** must be at least the contract's **activation amount**, or the
  contract keeps the SIGNA and doesn't run. Anything above it is what the contract
  sees with `getAmount()`.
- **The message** carries the method and its arguments, in blocks of 8 bytes. By
  convention the first block is the **method code** (the contract reads it as
  `message[0]` and dispatches on it), and the next blocks are the arguments
  (`message[1]`, `message[2]`, …). Each block is a number, written little-endian:
  an amount, an account id, a flag, or up to 8 bytes of text.
- **Nothing comes back.** The contract runs when a block is forged after the
  transaction arrived. Its effects (changed memory, map entries, payments it sends)
  are what you look at afterwards, in the [inspector](/guides/simulating/#inspect-a-deployed-contract).

The Tip Jar has one method, `WITHDRAW` (code `1`), and no arguments:

```c
#define WITHDRAW 1
// …
if (currentTx.message[0] == WITHDRAW) {
    withdraw();
}
```

So a withdraw request is 0.25 SIGNA (its activation amount) with the message
`0100000000000000`: the number 1 in 8 little-endian bytes. A tip is just SIGNA, with
no message.

:::tip
Before calling a contract on a network, try the same call in a
[simulator scenario](/guides/simulating/#write-a-scenario) or a
[test](/guides/testing/). They take the message in the same form.
:::

## From the Sandbox

The Sandbox's console sends contract calls without any code:

1. Open the **Send** drawer and choose **Payment**.
2. Pick the account in **From** and enter the contract's address in **To**. The
   Sandbox recognises a contract: it shows its name and "runs at … SIGNA or more",
   and fills that activation amount in for you.
3. Turn on **Attach a message**, keep **Arguments** selected and click
   **Add argument** for each 8-byte block, in the order the contract reads them.
   Each one is an **Integer**, an **Address**, a **Boolean** or a **Short text
   (≤ 8 bytes)**. The first one is the method code.
4. Check the hex the Sandbox shows under the arguments, then click **Send**.
5. Click **Forge**, then **Forge** again: the first block confirms the transaction,
   the next one lets the contract run.

For the Tip Jar's withdraw: one **Integer** argument with the value `1`, sent from
the account that deployed it. The hex reads `0100000000000000`.

Then look at the result in the Sandbox's **Contracts** tab or in the Studio's
inspector (network **Local testnet**): `unpaidTips` is back at 0, and the creator's
balance went up.

## From JavaScript with signumjs

`ledger.contract.callContractMethod` builds the transaction for you: `methodId` is
the first 8-byte block, `methodArgs` the ones after it.

```bash
npm install @signumjs/core @signumjs/util @signumjs/wallets @signumjs/crypto
```

### Signed by XT Wallet (any network)

In a web app, let the user's wallet sign. Pass only the public key, and signumjs
returns the unsigned transaction for XT Wallet to confirm. The private key never
touches your code.

```ts
import { LedgerClientFactory, type UnsignedTransaction } from "@signumjs/core";
import { Amount } from "@signumjs/util";
import { ExtensionWallet } from "@signumjs/wallets";

const TIP_JAR = "1234567890123456789"; // the contract's id
const WITHDRAW = "1"; // the method code from the contract

const wallet = new ExtensionWallet();
const connection = await wallet.connect({
  appName: "Tip Jar",
  networkName: "Signum-TESTNET", // "Signum" for Mainnet
});

// Talk to the node the wallet uses.
const ledger = LedgerClientFactory.createClient({ nodeHost: connection.currentNodeHost });
const fees = await ledger.network.getSuggestedFees();

const { unsignedTransactionBytes } = (await ledger.contract.callContractMethod({
  contractId: TIP_JAR,
  methodId: WITHDRAW,
  amountPlanck: Amount.fromSigna(0.25).getPlanck(), // the activation amount
  feePlanck: String(fees.standard),
  senderPublicKey: connection.publicKey,
})) as UnsignedTransaction;

const { transactionId } = await wallet.confirm(unsignedTransactionBytes);
console.log("Sent:", transactionId);
```

Arguments go in `methodArgs`, one per 8-byte block, as numbers or decimal strings:
for example `methodArgs: ["500000000", recipientAccountId]` for a method that takes
an amount and an account.

### Signed by a script (Sandbox only)

For scripts and automated checks against the Sandbox, sign with a Sandbox account's
passphrase. Run it with Node, Bun or Deno.

```ts
import { LedgerClientFactory } from "@signumjs/core";
import { Crypto, generateSignKeys } from "@signumjs/crypto";
import { NodeJSCryptoAdapter } from "@signumjs/crypto/adapters";
import { Amount } from "@signumjs/util";

Crypto.init(new NodeJSCryptoAdapter());

const ledger = LedgerClientFactory.createClient({ nodeHost: "http://localhost:6876" });

// A Sandbox account's passphrase, from the Sandbox's Accounts tab.
const keys = generateSignKeys(process.env.SANDBOX_PASSPHRASE!);

const result = await ledger.contract.callContractMethod({
  contractId: "1234567890123456789",
  methodId: "1",
  amountPlanck: Amount.fromSigna(0.25).getPlanck(),
  feePlanck: Amount.fromSigna(0.01).getPlanck(),
  senderPublicKey: keys.publicKey,
  senderPrivateKey: keys.signPrivateKey,
});
console.log("Sent:", result);
```

:::danger
Use this only with Sandbox accounts. A script that holds a real account's passphrase
or private key can spend everything in that account; for real networks, let a wallet
sign as shown above.
:::

## Check the result

A call only takes effect once the contract has run, one block after the
transaction is confirmed. Then:

- open the contract in the Studio's [inspector](/guides/simulating/#inspect-a-deployed-contract):
  the data stack shows the variables, the **Maps** tab the map entries;
- or read them with signumjs: `ledger.contract.getContract(id)` returns the
  contract's state, and `ledger.contract.getSingleContractMapValue(…)` one map entry.

If nothing changed, check the usual suspects: the amount was below the activation
amount, the method code doesn't match the contract's `#define`, the arguments are in
the wrong order, or no block has been forged since.
