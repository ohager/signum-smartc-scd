#!/usr/bin/env bun
/**
 * Packs the local Studio: the CLI (a plain Node script, so `npx` works without Bun) and,
 * next to it in dist/app, the Studio's production build.
 */
import { chmod, cp, rm } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";

const here = import.meta.dir;
const studio = path.resolve(here, "../../apps/studio");
const studioDist = path.join(studio, "dist");
const out = path.join(here, "dist");

if (!existsSync(path.join(studioDist, "index.html"))) {
  console.error(
    `No Studio build at ${studioDist}. Run \`bun run --cwd apps/studio build\` first.`,
  );
  process.exit(1);
}

const { version } = await Bun.file(path.join(studio, "package.json")).json();

await rm(out, { recursive: true, force: true });

const result = await Bun.build({
  entrypoints: [path.join(here, "src/cli.ts")],
  outdir: out,
  naming: "cli.js",
  target: "node",
  format: "esm",
  banner: "#!/usr/bin/env node",
  define: { __STUDIO_VERSION__: JSON.stringify(version) },
});
if (!result.success) {
  for (const log of result.logs) console.error(log);
  process.exit(1);
}
await chmod(path.join(out, "cli.js"), 0o755);

await cp(studioDist, path.join(out, "app"), {
  recursive: true,
  filter: (src) => !src.endsWith(".map"),
});

console.log(
  `Packed SmartC Studio ${version} into ${path.relative(process.cwd(), out)}`,
);
