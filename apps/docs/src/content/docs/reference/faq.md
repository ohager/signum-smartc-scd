---
title: FAQ & troubleshooting
description: Answers to common questions and problems.
---

## Projects and data

### Where are my projects stored?

In this browser, on this computer. Nothing is uploaded unless you link a project to
GitHub or deploy a contract. Another browser, another computer or a private window
won't see your projects. See [Projects & files](/guides/projects-and-files/).

### How do I back up a project?

Use **Download (zip)** on the project folder, or keep the project in sync with
[GitHub](/guides/github-sync/). To restore, use **Import** on the home page and
choose the ZIP.

### My projects are gone.

Clearing the browser's site data (cookies and site data, or "clear browsing data" for
all time) deletes them, and so does a private window once it's closed. If you have a
ZIP or a GitHub link, import them again. Back up regularly: the Studio is in alpha.

## Writing and compiling

### Compile is greyed out.

The contract has a compiler error. The editor toolbar shows the message, and the line
is marked in red. Fix it and the button comes back.

### The compiler accepts my code, but there are yellow warnings.

Those are lint warnings: code that works but has a known weak spot. Hover the marker
for the reason and a suggested fix. See
[Writing code](/guides/writing-code/#fix-lint-warnings).

### What should the activation amount be?

At least the cost of the most expensive single transaction. The gas analysis warns
when it's too low and suggests a value. See
[Size the activation amount](/guides/writing-code/#size-the-activation-amount).

## Testing and simulating

### My test fails with values I don't expect.

Look at the values shown at the end of each line after the run, and click them to
inspect them. A common cause: the transaction's amount doesn't include the activation
amount, so the contract never runs for it. Amounts are in planck
(`1_0000_0000n` = 1 SIGNA).

### The simulator says the round is over, but nothing more happens.

The contract has handled the current block. Click **⛏ Next block** to forge the next
one, then **▶ Start**. Transactions only arrive with the block they're scheduled for.

### The contract hasn't sent its payment yet.

Payments a contract sends arrive with the next block, both in the simulator and on
the chain.

## Deploying

### Should I deploy to Testnet or Mainnet?

Testnet first, always. Testnet SIGNA are free, and a deployed contract can't be
changed. Move to Mainnet once the contract has been tested and used on Testnet.

### The Studio says it expected another network.

XT Wallet is connected to a node of a different network than the one you chose.
Switch the node in XT Wallet, or connect with the other network in the Studio.

### My contract isn't found right after deploying.

It exists once its transaction is in a block, usually within a few minutes. The
inspector says so too, and **Retry** checks again.

### My contract is too large to deploy.

Above 10 KiB a contract can't be deployed; make it smaller. Between 8 and 10 KiB, XT
Wallet can't sign it and the Studio needs your passphrase instead. See
[Large contracts](/guides/deploying/#large-contracts).

## AI assistant

### The assistant won't connect.

Check that your agent is running, that the port in the Connect dialog matches the
relay's, and that only one Studio tab is connected. The
[troubleshooting section](/guides/ai-assistant/#troubleshooting) of the assistant
guide covers the error messages.

## Still stuck?

Report a problem or ask on
[GitHub](https://github.com/ohager/signum-smartc-scd/issues).
