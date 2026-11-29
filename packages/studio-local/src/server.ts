import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import {
  createServer,
  type IncomingMessage,
  type Server,
  type ServerResponse,
} from "node:http";
import { extname, join, resolve, sep } from "node:path";

const MIME: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".map": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
  ".txt": "text/plain; charset=utf-8",
  ".wasm": "application/wasm",
};

/** The bundler's content-hashed outputs (chunk-44zbg82s.js, favicon-28jw53qy.svg) never change under their name. */
const HASHED = /-[a-z0-9]{8}\.[a-z0-9]+$/;

export interface StudioServerOptions {
  /** The built Studio (apps/studio/dist). */
  root: string;
  /**
   * When set, requests that reach the server through another loopback name
   * (127.0.0.1 instead of localhost) are redirected to this host. IndexedDB is per origin,
   * so this keeps the user's projects in one place.
   */
  canonicalHost?: string;
}

const LOOPBACK_HOST = /^(127\.0\.0\.1|localhost|\[::1\])(:\d+)?$/;

/** Maps a URL path to a file under root, or null if it would leave root or is malformed. */
export function resolveInRoot(root: string, pathname: string): string | null {
  let decoded: string;
  try {
    decoded = decodeURIComponent(pathname);
  } catch {
    return null;
  }
  if (decoded.includes("\0")) return null;
  const base = resolve(root);
  const file = resolve(join(base, decoded));
  return file === base || file.startsWith(base + sep) ? file : null;
}

async function fileAt(path: string): Promise<{ size: number } | null> {
  try {
    const s = await stat(path);
    return s.isFile() ? { size: s.size } : null;
  } catch {
    return null;
  }
}

function send(
  res: ServerResponse,
  req: IncomingMessage,
  status: number,
  body: string,
  headers: Record<string, string> = {},
) {
  res.writeHead(status, {
    "Content-Type": "text/plain; charset=utf-8",
    "Content-Length": Buffer.byteLength(body),
    ...headers,
  });
  res.end(req.method === "HEAD" ? undefined : body);
}

export function createStudioServer({
  root,
  canonicalHost,
}: StudioServerOptions): Server {
  const index = join(resolve(root), "index.html");

  return createServer(async (req, res) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Referrer-Policy", "no-referrer");

    if (req.method !== "GET" && req.method !== "HEAD")
      return send(res, req, 405, "Method Not Allowed", { Allow: "GET, HEAD" });

    const host = req.headers.host ?? "";
    if (canonicalHost && host !== canonicalHost && LOOPBACK_HOST.test(host)) {
      return send(res, req, 308, "Moved", {
        Location: `http://${canonicalHost}${req.url ?? "/"}`,
      });
    }

    const pathname = new URL(req.url ?? "/", "http://studio").pathname;
    const requested = resolveInRoot(root, pathname);
    if (!requested) return send(res, req, 400, "Bad Request");

    let path = requested;
    let found = await fileAt(path);
    if (!found) {
      // A path with a file extension is a missing asset; anything else is a route of the SPA.
      if (extname(pathname)) return send(res, req, 404, "Not Found");
      path = index;
      found = await fileAt(path);
      if (!found)
        return send(
          res,
          req,
          500,
          "The Studio build is missing: index.html not found.",
        );
    }

    const name = path.slice(path.lastIndexOf(sep) + 1);
    res.writeHead(200, {
      "Content-Type":
        MIME[extname(name).toLowerCase()] ?? "application/octet-stream",
      "Content-Length": found.size,
      "Cache-Control": HASHED.test(name)
        ? "public, max-age=31536000, immutable"
        : "no-cache",
    });
    if (req.method === "HEAD") return res.end();
    createReadStream(path)
      .on("error", () => res.destroy())
      .pipe(res);
  });
}
