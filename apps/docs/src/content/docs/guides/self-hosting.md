---
title: Self-hosting
description: "Run SmartC Studio on your own computer or server, with npx or Docker."
---

## What this is for

SmartC Studio usually runs at
[smartc-studio.signum-network.dev](https://smartc-studio.signum-network.dev). You can
also run the same Studio yourself: on your own computer, so you don't depend on the
hosted site, or on a server for your team.

## How it works

- **Only files are served.** The Studio is a web page that runs entirely in your
  browser. Whoever serves it, the hosted site or your own computer, only hands out its
  files and never sees your projects.
- **Projects live in the browser, per address.** Your browser keeps projects and
  settings separately for every address. Projects you create at
  `http://localhost:6880` don't show up in the hosted Studio or at another port, and
  the other way round. To move projects, use ZIP export and import or GitHub sync; see
  [Back up and move projects](/guides/projects-and-files/#back-up-and-move-projects).
- **Always the same port.** Both ways below use port 6880, so you see the same
  projects whichever one you use.
- **Nodes and wallets as usual.** The self-hosted Studio talks to the same Signum
  nodes and to your wallet just like the hosted one.

## Run it with npx

You need Node.js 20 or newer.

```bash
npx @smartc-studio/studio
```

The Studio opens in your browser at `http://localhost:6880`. Stop it with Ctrl+C.

| Option | Does |
|---|---|
| `--port <n>` | uses another port (or `PORT`) |
| `--host <addr>` | listens on another address (or `HOST`) |
| `--no-open` | doesn't open the browser |

## Run it with Docker

```bash
docker run -d --name smartc-studio -p 127.0.0.1:6880:8080 --restart unless-stopped ghcr.io/ohager/smartc-studio
```

Then open `http://localhost:6880`. The container only serves the Studio's files, so it
needs no volume: your projects stay in the browser.

To build the image yourself, from a checkout of the
[repository](https://github.com/ohager/signum-smartc-scd):

```bash
docker compose -f apps/studio/docker/compose.yml up -d --build
```

## Reach it from other machines

By default both ways only listen on your own computer. To open the Studio to your
network, start npx with `--host 0.0.0.0`, or publish the container's port without
`127.0.0.1:`. Then put HTTPS in front of it, for example with a reverse proxy:
browsers offer some features the Studio needs, such as the clipboard and
cryptography, only to secure pages, and plain HTTP counts as secure only on
`localhost`.

## With the AI assistant

The relay accepts only the hosted Studio unless told otherwise. The Connect dialog
notices that the Studio runs at another address and adds `--allow-origin` to the
commands it shows. See [Port and origins](/guides/ai-assistant/#port-and-origins).

## Update

- **npx:** start it once with `npx @smartc-studio/studio@latest`.
- **Docker:** run `docker pull ghcr.io/ohager/smartc-studio`, remove the container with
  `docker rm -f smartc-studio`, and start it again with the `docker run` command above.

Your projects are not affected: they live in the browser.
