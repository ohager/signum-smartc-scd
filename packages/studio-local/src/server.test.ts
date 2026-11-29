import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createStudioServer, resolveInRoot } from "./server";

describe("resolveInRoot", () => {
  test("stays inside root", () => {
    expect(resolveInRoot("/srv/app", "/index.html")).toBe(
      "/srv/app/index.html",
    );
    expect(resolveInRoot("/srv/app", "/fonts/a%20b.woff2")).toBe(
      "/srv/app/fonts/a b.woff2",
    );
  });
  test("refuses escapes, NUL bytes and malformed escapes", () => {
    expect(resolveInRoot("/srv/app", "/../secret")).toBeNull();
    expect(resolveInRoot("/srv/app", "/..%2f..%2fetc/passwd")).toBeNull();
    expect(resolveInRoot("/srv/app", "/%2e%2e/app-other/x")).toBeNull();
    expect(resolveInRoot("/srv/app", "/a%00.js")).toBeNull();
    expect(resolveInRoot("/srv/app", "/%E0%A4%A")).toBeNull();
  });
});

describe("createStudioServer", () => {
  let dir: string;
  let base: string;
  let server: ReturnType<typeof createStudioServer>;
  let canonical: ReturnType<typeof createStudioServer>;
  let canonicalPort: number;

  beforeAll(async () => {
    dir = mkdtempSync(join(tmpdir(), "studio-local-"));
    const root = join(dir, "app");
    mkdirSync(join(root, "fonts"), { recursive: true });
    writeFileSync(
      join(root, "index.html"),
      "<!doctype html><title>Studio</title>",
    );
    writeFileSync(join(root, "chunk-44zbg82s.js"), "export {}");
    writeFileSync(join(root, "testbed-worker.js"), "self.onmessage = () => {}");
    writeFileSync(join(root, "fonts", "fonts.css"), "@font-face{}");
    writeFileSync(join(dir, "secret.txt"), "nope");

    server = createStudioServer({ root });
    await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
    base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;

    canonical = createStudioServer({ root, canonicalHost: "localhost:6880" });
    await new Promise<void>((r) => canonical.listen(0, "127.0.0.1", r));
    canonicalPort = (canonical.address() as AddressInfo).port;
  });

  afterAll(() => {
    server.close();
    canonical.close();
    rmSync(dir, { recursive: true, force: true });
  });

  test("serves files with their type; hashed chunks are immutable, the rest revalidates", async () => {
    const chunk = await fetch(`${base}/chunk-44zbg82s.js`);
    expect(chunk.status).toBe(200);
    expect(chunk.headers.get("content-type")).toBe(
      "text/javascript; charset=utf-8",
    );
    expect(chunk.headers.get("cache-control")).toContain("immutable");

    const worker = await fetch(`${base}/testbed-worker.js`);
    expect(worker.headers.get("cache-control")).toBe("no-cache");
    expect(await worker.text()).toBe("self.onmessage = () => {}");

    const css = await fetch(`${base}/fonts/fonts.css`);
    expect(css.headers.get("content-type")).toBe("text/css; charset=utf-8");
  });

  test("routes of the SPA get index.html, missing assets a 404", async () => {
    for (const route of ["/", "/projects/my-contract", "/deploy?x=1"]) {
      const res = await fetch(base + route);
      expect(res.status).toBe(200);
      expect(res.headers.get("content-type")).toBe("text/html; charset=utf-8");
      expect(res.headers.get("cache-control")).toBe("no-cache");
      expect(await res.text()).toContain("<title>Studio</title>");
    }
    expect((await fetch(`${base}/chunk-missing0.js`)).status).toBe(404);
  });

  test("never serves files outside the build", async () => {
    const res = await fetch(`${base}/..%2fsecret.txt`);
    expect(res.status).toBe(400);
    expect(await res.text()).not.toContain("nope");
  });

  test("only GET and HEAD", async () => {
    expect((await fetch(`${base}/`, { method: "POST" })).status).toBe(405);
    const head = await fetch(`${base}/chunk-44zbg82s.js`, { method: "HEAD" });
    expect(head.status).toBe(200);
    expect(head.headers.get("content-length")).toBe("9");
  });

  test("redirects other loopback names to the canonical host, keeping the path", async () => {
    const res = await fetch(
      `http://127.0.0.1:${canonicalPort}/projects/a?b=1`,
      { redirect: "manual" },
    );
    expect(res.status).toBe(308);
    expect(res.headers.get("location")).toBe(
      "http://localhost:6880/projects/a?b=1",
    );
  });

  test("leaves non-loopback hosts alone (reverse proxies, LAN names)", async () => {
    const res = await fetch(`http://127.0.0.1:${canonicalPort}/`, {
      headers: { Host: "studio.lan" },
    });
    expect(res.status).toBe(200);
  });
});
