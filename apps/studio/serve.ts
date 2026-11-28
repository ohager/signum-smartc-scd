import { serve } from "bun";
import index from "./src/index.html";
import { studioFonts } from "@smartc-studio/climates/font-files";

/** Fixed URL -> entry, mirroring the standalone files build.ts emits. */
const WORKERS: Record<string, string> = {
  "/testbed-worker.js": "./src/features/testbed/runner/worker.ts",
  "/analysis-worker.js": "./src/features/analysis/worker/analysis-worker.ts",
};

const workerCache = new Map<string, { mtimeMs: number; code: string }>();

async function buildWorker(entrypoint: string): Promise<Response> {
  const { mtimeMs } = await Bun.file(entrypoint).stat();
  const cached = workerCache.get(entrypoint);

  if (cached && cached.mtimeMs === mtimeMs) {
    return new Response(cached.code, {
      headers: { "Content-Type": "text/javascript" },
    });
  }

  const result = await Bun.build({
    entrypoints: [entrypoint],
    target: "browser",
    splitting: false,
  });

  if (!result.success) {
    const logs = result.logs.map((log) => String(log)).join("\n");
    return new Response(logs, { status: 500 });
  }

  const code = await result.outputs[0].text();
  workerCache.set(entrypoint, { mtimeMs, code });

  return new Response(code, {
    headers: { "Content-Type": "text/javascript" },
  });
}

/** What build.ts writes next to the bundle, so development matches production. */
const fonts = studioFonts();
const fontFiles = new Map(fonts.files.map((f) => [f.name, f.path]));

const server = serve({
  routes: {
    "/fonts/fonts.css": () => new Response(fonts.css, { headers: { "Content-Type": "text/css" } }),
    "/fonts/:name": (req) => {
      const file = fontFiles.get(req.params.name);
      return file ? new Response(Bun.file(file)) : new Response("Not found", { status: 404 });
    },
    "/favicon.ico": () => new Response(Bun.file("./src/favicon.ico")),
    ...Object.fromEntries(Object.entries(WORKERS).map(([url, entry]) => [url, () => buildWorker(entry)])),
    "/*": index,
  },
  development: process.env.NODE_ENV !== "production",
});

console.log(`🚀 Server running at ${server.url}`);
