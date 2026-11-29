# SmartC Studio

**Build, test, simulate and deploy Signum smart contracts in your browser, with nothing to install.**

https://github.com/user-attachments/assets/f327a5a4-8bb5-40ee-b09e-030abe2d3f35

SmartC Studio is a free, open-source workspace for writing smart contracts for the
[Signum](https://signum.network) blockchain. It takes you from the first line of code to a
contract running on the blockchain, all in one place.

<p>
  <a href="https://smartc-studio.signum-network.dev"><b>Open SmartC Studio →</b></a>
  &nbsp;·&nbsp;
  <a href="https://docs.smartc-studio.signum-network.dev"><b>Read the documentation →</b></a>
</p>

> [!WARNING]
> **SmartC Studio is in alpha.** Things may change or break, including the projects stored
> in your browser. Back up your projects regularly (**Download (zip)**) and try your contracts on
> **Testnet** first, where test money is free and worth nothing.

## What is a smart contract?

A smart contract is a small program that lives on a blockchain and has its own account.
It wakes up when someone sends it a transaction, does what its code says (remember
something, send coins somewhere), and nobody can change it afterwards. That is what makes
it trustworthy, and why testing it before you publish it matters.

New to all of this? [What is a smart contract?](https://docs.smartc-studio.signum-network.dev/start-here/what-is-a-smart-contract/)
explains it in plain words.

## What you can do with it

Every contract goes through four steps, and the Studio has a place for each:

| Step            | What happens                                                                                                                      |
| --------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| ✏️ **Write**    | Write your contract in SmartC, a C-like language. The editor checks your code as you type and tells you what it will cost to run. |
| ✅ **Test**     | Run tests that prove your contract does the right thing.                                                                          |
| 🔍 **Simulate** | Play your contract through on a simulated blockchain, block by block, and watch what happens inside.                              |
| 🚀 **Deploy**   | Publish your contract to Testnet or Mainnet with the XT Wallet browser extension.                                                 |

And around those steps:

- **Look inside contracts that are already live** on the blockchain.
- **Keep your projects on GitHub**: import, pull and push, right from the Studio.
- **Work with an AI assistant** such as Claude Code, while you watch and stay in control.
- **Choose your language and colours**: English, Deutsch, Português (Brasil), Français,
  Español, Italiano, Українська, Русский and 简体中文, with several colour themes.

Your projects stay in your browser. There is no account to create and no server that stores
your code. The [privacy page](https://docs.smartc-studio.signum-network.dev/privacy/) has the
details.

## Get started

You need a desktop browser, nothing else. A wallet is only needed for the very last step,
publishing a contract.

1. **Open [SmartC Studio](https://smartc-studio.signum-network.dev).**
2. **Follow the [quick start](https://docs.smartc-studio.signum-network.dev/quick-start/):** in
   about 15 minutes it takes a finished example contract, the _Tip Jar_, through all four
   steps. You don't have to write any code yourself.

Not sure where to begin? Pick the path that fits you:

| You are…                                                                  | Start here                                                                                                      |
| ------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| **Familiar with Signum** (you have an account and know SIGNA and Testnet) | [Quick start](https://docs.smartc-studio.signum-network.dev/quick-start/)                                       |
| **A developer, new to Signum**                                            | [Signum concepts for developers](https://docs.smartc-studio.signum-network.dev/start-here/concepts/)            |
| **New to all of this**                                                    | [What is a smart contract?](https://docs.smartc-studio.signum-network.dev/start-here/what-is-a-smart-contract/) |

The [documentation](https://docs.smartc-studio.signum-network.dev) is available in the same nine
languages as the Studio and has a guide for every part of it.

### Run it on your own machine

The Studio also runs locally, with Node 20 or newer:

```sh
npx @smartc-studio/studio
```

or as a container, from a checkout of this repository:

```sh
docker compose -f apps/studio/docker/compose.yml up -d
```

Both serve it at <http://localhost:6880>. Your projects stay in the browser, tied to that
address, so they are separate from the ones in the hosted Studio (move them with ZIP export
and import, or GitHub sync). See [`packages/studio-local`](packages/studio-local/README.md)
for the details.

## Help and feedback

- **Something doesn't work, or you have an idea?** [Open an issue](https://github.com/ohager/signum-smartc-scd/issues).
- **Common questions** are answered in the [FAQ](https://docs.smartc-studio.signum-network.dev/reference/faq/).
- **Learn more about Signum** at [signum.network](https://signum.network) and in the
  [Signum documentation](https://docs.signum.network/signum).

## Contributing

Contributions are welcome: bug reports, translations, documentation and code.

- [CONTRIBUTING.md](CONTRIBUTING.md): how to report bugs, suggest changes and open a pull request.
- [DEVELOPMENT.md](DEVELOPMENT.md): how the project is built, run locally, tested and released.
- [CHANGELOG.md](CHANGELOG.md): what changed in each release.

## License

[Apache License 2.0](LICENSE)
