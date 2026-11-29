/**
 * The local Studio keeps everything in the browser's IndexedDB, which belongs to the page's
 * origin (scheme, host and port). A fixed default port keeps the origin, and with it the
 * user's projects, the same from one start to the next.
 */
export const DEFAULT_PORT = 6880;
export const DEFAULT_HOST = "127.0.0.1";

/** 6876/6877 belong to a local Signum node, 6890 to the MCP relay. */
const RESERVED_PORTS = [6876, 6877, 6890];

export interface LocalConfig {
  port: number;
  host: string;
  /** Open the Studio in the default browser once the server listens. */
  open: boolean;
}

export const USAGE = `Usage: smartc-studio [options]

Serves SmartC Studio on your own machine.

Options:
  --port <n>     Port to listen on (default ${DEFAULT_PORT}, env PORT)
  --host <addr>  Address to bind (default ${DEFAULT_HOST}, env HOST).
                 Use 0.0.0.0 to reach the Studio from other machines.
  --no-open      Do not open the browser
  -h, --help     Show this help
  -v, --version  Show the version

Your projects live in the browser, tied to the address you open the Studio at.
Keep using the same port and host name, or they will seem to be gone.`;

function parsePort(raw: string): number {
  if (!/^\d+$/.test(raw))
    throw new Error(`Invalid port "${raw}": must be an integer.`);
  const port = Number(raw);
  if (port < 1 || port > 65535)
    throw new Error(`Invalid port ${port}: must be between 1 and 65535.`);
  if (RESERVED_PORTS.includes(port))
    throw new Error(
      `Port ${port} is reserved (Signum node or MCP relay); choose another one.`,
    );
  return port;
}

export function parseConfig(
  argv: string[],
  env: Record<string, string | undefined>,
): LocalConfig {
  let port = env.PORT;
  let host = env.HOST;
  let open = true;
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]!;
    if (arg === "--no-open") {
      open = false;
      continue;
    }
    const eq = arg.indexOf("=");
    const [name, inline] =
      arg.startsWith("--") && eq > 0
        ? [arg.slice(0, eq), arg.slice(eq + 1)]
        : [arg, undefined];
    if (name !== "--port" && name !== "--host")
      throw new Error(`Unknown option "${arg}".`);
    const value = inline ?? argv[++i];
    if (value === undefined || value === "" || value.startsWith("--"))
      throw new Error(`${name} needs a value.`);
    if (name === "--port") port = value;
    else host = value;
  }
  return {
    port: port === undefined || port === "" ? DEFAULT_PORT : parsePort(port),
    host: host || DEFAULT_HOST,
    open,
  };
}

const LOOPBACK = new Set(["127.0.0.1", "localhost", "::1", "[::1]"]);

export const isLoopback = (host: string) => LOOPBACK.has(host);

/**
 * The address to show and open. Loopback binds are always shown as localhost, so the user
 * lands on one origin instead of splitting projects between 127.0.0.1 and localhost.
 */
export function publicUrl({
  host,
  port,
}: Pick<LocalConfig, "host" | "port">): string {
  const shown =
    isLoopback(host) || host === "0.0.0.0" || host === "::"
      ? "localhost"
      : host.includes(":")
        ? `[${host}]`
        : host;
  return `http://${shown}:${port}`;
}
