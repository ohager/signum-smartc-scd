import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parseConfig, publicUrl, USAGE, type LocalConfig } from "./config";
import { createStudioServer } from "./server";

declare const __STUDIO_VERSION__: string;
const VERSION =
  typeof __STUDIO_VERSION__ === "string" ? __STUDIO_VERSION__ : "dev";

/** The built Studio is copied next to cli.js by build.ts. */
const ROOT = join(dirname(fileURLToPath(import.meta.url)), "app");

function openBrowser(url: string) {
  const [cmd, args] =
    process.platform === "darwin"
      ? ["open", [url]]
      : process.platform === "win32"
        ? ["cmd", ["/c", "start", "", url]]
        : ["xdg-open", [url]];
  try {
    spawn(cmd, args, { stdio: "ignore", detached: true })
      .on("error", () => {})
      .unref();
  } catch {
    // No browser to open (a server, a container): the printed address is enough.
  }
}

export function startStudio(config: LocalConfig) {
  if (!existsSync(join(ROOT, "index.html"))) {
    console.error(
      `The Studio build is missing at ${ROOT}. Reinstall the package.`,
    );
    process.exit(1);
  }
  const url = publicUrl(config);
  const server = createStudioServer({
    root: ROOT,
    canonicalHost: `localhost:${config.port}`,
  });

  server.on("error", (err: NodeJS.ErrnoException) => {
    if (err.code === "EADDRINUSE") {
      console.error(
        `Port ${config.port} is already in use. Is the Studio already running at ${url}? Otherwise start it with --port <n>.`,
      );
    } else {
      console.error(err.message);
    }
    process.exit(1);
  });

  server.listen(config.port, config.host, () => {
    console.log(`SmartC Studio ${VERSION} running at ${url}`);
    console.log(
      "Your projects are stored in this browser, under this address. Press Ctrl+C to stop.",
    );
    if (config.open) openBrowser(url);
  });

  const stop = () => server.close(() => process.exit(0));
  process.on("SIGINT", stop);
  process.on("SIGTERM", stop);
}

if (import.meta.main !== false) {
  const argv = process.argv.slice(2);
  if (argv.includes("-h") || argv.includes("--help")) {
    console.log(USAGE);
    process.exit(0);
  }
  if (argv.includes("-v") || argv.includes("--version")) {
    console.log(VERSION);
    process.exit(0);
  }
  let config: LocalConfig;
  try {
    config = parseConfig(argv, process.env);
  } catch (e) {
    console.error(`${e instanceof Error ? e.message : String(e)}\n\n${USAGE}`);
    process.exit(2);
  }
  startStudio(config);
}
