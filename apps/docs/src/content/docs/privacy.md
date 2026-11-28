---
title: Privacy
description: "SmartC Studio and these docs collect nothing about you: no accounts, no analytics, no cookies, no tracking."
---

**Short version: we collect nothing.** SmartC Studio and this documentation have no
user accounts, no analytics, no tracking, no advertising and no cookies. Your projects
stay in your browser. This page explains what happens to your data in detail, so you
can check that for yourself.

_Last changed: 28 November 2026._

## What stays in your browser

The Studio runs entirely in your browser. Everything you create or set up is kept
there, in your browser's own storage, and nowhere else:

- your projects and files (IndexedDB for the contents, localStorage for the file list);
- your settings: climate, language, layout, inspector networks (localStorage);
- your GitHub token, if you use [GitHub sync](/guides/github-sync/) (localStorage).

Nothing of it is sent to us, because there is no "us" to send it to: the Studio has
no server of its own. Clearing your browser's site data for the Studio deletes all of
it, so export or sync projects you want to keep.

## What your browser talks to, and why

The Studio and these docs are static websites. Like any website, they're delivered
by a host, and some features talk to services you choose. These are all of them:

| Who | When | What they receive |
|---|---|---|
| **Vercel** (hosts the Studio and the docs) | when you load a page | your IP address and the usual request data (browser, page), as every web server does. We don't use Vercel's analytics, and we don't look at or keep these logs. |
| **Signum nodes** | when you connect a wallet, deploy, inspect a contract or check deployments | the requests for that: your account id, contract ids, transactions. Which node is up to you: the one your wallet uses, a default public node (`europe.signum.network`, `europe3.testnet.signum.network`), your own, or the [Sandbox](/guides/sandbox/) on your computer. |
| **GitHub** (`api.github.com`) | only if you use GitHub sync | your token and the repository content you push or pull. |
| **The AI assistant relay** | only if you connect the [AI assistant](/guides/ai-assistant/) | it runs on your own computer (`127.0.0.1`); what it sends on is up to the AI tool you connect to it. |
| **YouTube** (`img.youtube.com`) | only if the Studio's home page lists videos | your IP address, when the video thumbnails load. Playing a video opens YouTube itself. |

Fonts are bundled with the Studio and the docs, so no font service sees your visit.
Links to other sites (the block explorer, GitHub, Signum's documentation) only take
you there when you click them.

## Your wallet and passphrases

Your wallet (XT Wallet) holds your keys; the Studio never sees them. It prepares
transactions and the wallet asks you to confirm.

The one exception is the deployment of a large contract (8 to 10 KiB), which XT
Wallet can't sign. There, the Studio sends the passphrase you enter from your browser
directly to the Signum node your wallet is connected to, which signs the transaction.
It **never** reaches the Studio's host, isn't stored and isn't logged by the Studio.
See [Where your passphrase goes](/guides/deploying/#where-your-passphrase-goes).

## The smart contracts you deploy

A blockchain is public by design. Whatever you deploy to Signum, and every
transaction you send, is visible to everyone, for good, and can't be deleted. That's
the nature of the network, not something the Studio can change.

## Questions

Ask in the project's [GitHub issues](https://github.com/ohager/signum-smartc-scd/issues).
If this policy changes, the change is visible in the project's public history, and
the date above is updated.
