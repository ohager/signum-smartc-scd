# @smartc-studio/studio

Run [SmartC Studio](https://github.com/ohager/signum-smartc-scd), the IDE for Signum smart contracts, on your own machine. It is the same Studio as at [smartc-studio.signum-network.dev](https://smartc-studio.signum-network.dev), served from your computer instead. Requires Node 20 or newer.

```sh
npx @smartc-studio/studio
```

The Studio opens at <http://localhost:6880>. Press Ctrl+C to stop it.

## Your projects live in the browser

The Studio has no server-side storage: projects, settings and GitHub tokens are kept in your browser, tied to the address you open it at. So:

- **Keep the address.** Projects created at `http://localhost:6880` are not visible at another port, at `127.0.0.1`, or at the hosted Studio. The server sends `127.0.0.1` to `localhost` for you, so only the port matters.
- **Moving projects** between the hosted and the local Studio goes through ZIP export and import, or through GitHub sync.

## Options

```
--port <n>     Port to listen on (default 6880, env PORT)
--host <addr>  Address to bind (default 127.0.0.1, env HOST)
--no-open      Do not open the browser
-h, --help     Show the help
-v, --version  Show the version
```

By default only your own machine can reach the Studio. `--host 0.0.0.0` makes it reachable from your network; put TLS in front then, because browsers only offer Web Crypto and the clipboard to secure contexts (plain-HTTP `localhost` is the one exception).

## With a coding agent

The [MCP relay](https://www.npmjs.com/package/@smartc-studio/mcp) accepts the hosted Studio by default. For the local one, it has to be told the address; the Connect dialog in the Studio fills that in for you:

```sh
claude mcp add --scope user smartc-studio -- npx -y @smartc-studio/mcp --allow-origin http://localhost:6880
```

## Docker

The same build also comes as a container image:

```sh
docker run -d -p 127.0.0.1:6880:8080 ghcr.io/ohager/smartc-studio
```

More in the [self-hosting guide](https://docs.smartc-studio.signum-network.dev/guides/self-hosting/).
