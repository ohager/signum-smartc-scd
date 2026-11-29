#!/usr/bin/env bun
/**
 * Cuts a Studio release from `development`.
 *
 *   bun run release <version> [--publish]
 *
 * Write the CHANGELOG entry first (`## <version> — YYYY-MM-DD`): release notes
 * are written by a person, not generated. The script then checks that the
 * branch is development and even with origin, that nothing else is
 * uncommitted, that the version is new and greater, bumps
 * apps/studio/package.json, packages/studio-local/package.json (the npx package
 * ships the same build) and bun.lock, runs the tests and the builds (Studio, npx
 * package, docs), and commits and tags. Nothing leaves the machine unless --publish
 * is given: then development, the tag and main go out in one atomic push (main is
 * fast-forwarded to development, which deploys production).
 */

const PACKAGE = "apps/studio/package.json";
/** Versioned with the Studio: `npx @smartc-studio/studio` serves exactly this build. */
const LOCAL_PACKAGE = "packages/studio-local/package.json";
const CHANGELOG = "CHANGELOG.md";
const SEMVER = /^(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?$/;

export const isVersion = (v: string) => SEMVER.test(v);

/** Semver precedence: >0 when a is newer than b. */
export function compareVersions(a: string, b: string): number {
  const [, ...pa] = SEMVER.exec(a)!;
  const [, ...pb] = SEMVER.exec(b)!;
  for (let i = 0; i < 3; i++) {
    const d = Number(pa[i]) - Number(pb[i]);
    if (d) return d;
  }
  const [preA, preB] = [pa[3], pb[3]];
  if (!preA || !preB) return preA ? -1 : preB ? 1 : 0; // a release outranks its pre-releases
  const [ia, ib] = [preA.split("."), preB.split(".")];
  for (let i = 0; i < Math.max(ia.length, ib.length); i++) {
    if (ia[i] === undefined) return -1;
    if (ib[i] === undefined) return 1;
    const [na, nb] = [
      /^\d+$/.test(ia[i]) ? Number(ia[i]) : NaN,
      /^\d+$/.test(ib[i]) ? Number(ib[i]) : NaN,
    ];
    if (!isNaN(na) && !isNaN(nb)) {
      if (na !== nb) return na - nb;
    } else if (ia[i] !== ib[i]) {
      return isNaN(na) === isNaN(nb)
        ? ia[i] < ib[i]
          ? -1
          : 1
        : isNaN(na)
          ? 1
          : -1;
    }
  }
  return 0;
}

export function hasChangelogEntry(changelog: string, version: string): boolean {
  const escaped = version.replace(/[.+-]/g, "\\$&");
  return new RegExp(`^## ${escaped} — \\d{4}-\\d{2}-\\d{2}\\s*$`, "m").test(
    changelog,
  );
}

/** Everything the release touches outside itself, so it can be tested. */
export interface Runner {
  /** Runs a shell command in the repo root; returns trimmed stdout, throws on failure. */
  run(cmd: string): string;
  read(path: string): string;
  write(path: string, content: string): void;
  print(line: string): void;
}

/**
 * One atomic push: development, the tag and main move together or not at all (main only
 * fast-forwards; if it diverged, nothing is pushed). --no-verify skips the pre-push hook,
 * which would only rerun the `bun test` this release just ran on the same commit.
 */
const pushCommand = (version: string) =>
  `git push --atomic --no-verify origin development v${version} development:main`;

export async function release(
  { version, publish }: { version: string; publish: boolean },
  io: Runner,
): Promise<void> {
  const fail = (why: string): never => {
    throw new Error(why);
  };

  // 1. Checks — nothing is changed until all of them pass.
  if (!isVersion(version))
    fail(`"${version}" is not a semver version (e.g. 0.2.0-alpha.1)`);
  const pkg = io.read(PACKAGE);
  const current =
    /"version":\s*"([^"]+)"/.exec(pkg)?.[1] ?? fail(`no version in ${PACKAGE}`);
  if (compareVersions(version, current) <= 0)
    fail(`${version} must be greater than the current ${current}`);
  if (io.run("git rev-parse --abbrev-ref HEAD") !== "development")
    fail("releases are cut from development");
  io.run("git fetch origin");
  if (
    io.run("git rev-parse HEAD") !== io.run("git rev-parse origin/development")
  )
    fail(
      "development is not even with origin/development — pull or push first",
    );
  const dirty = io
    .run("git status --porcelain")
    .split("\n")
    .filter(Boolean)
    .filter((l) => !l.endsWith(CHANGELOG));
  if (dirty.length)
    fail(`uncommitted changes besides ${CHANGELOG}:\n${dirty.join("\n")}`);
  if (io.run(`git tag --list v${version}`))
    fail(`tag v${version} already exists`);
  if (!hasChangelogEntry(io.read(CHANGELOG), version))
    fail(
      `${CHANGELOG} has no "## ${version} — YYYY-MM-DD" entry — write the release notes first`,
    );

  // 2. Bump and verify; undo the bump if anything fails.
  io.print(`Releasing ${current} → ${version}`);
  const localPkg = io.read(LOCAL_PACKAGE);
  const bump = (json: string) =>
    json.replace(/("version":\s*")[^"]+(")/, `$1${version}$2`);
  io.write(PACKAGE, bump(pkg));
  io.write(LOCAL_PACKAGE, bump(localPkg));
  try {
    io.run("bun install");
    io.run("bun test");
    io.run("bun run --cwd apps/studio build");
    io.run("bun run --cwd packages/studio-local build");
    // The docs deploy with the release (from main): a broken docs build blocks it.
    io.run("bun run --cwd apps/docs build");
  } catch (error) {
    io.write(PACKAGE, pkg);
    io.write(LOCAL_PACKAGE, localPkg);
    io.run("git checkout -- bun.lock");
    throw error;
  }

  // 3. Commit and tag.
  io.run(`git add ${CHANGELOG} ${PACKAGE} ${LOCAL_PACKAGE} bun.lock`);
  io.run(`git commit -m "chore(release): ${version}"`);
  io.run(`git tag -a v${version} -m "${version}"`);
  io.print(`Committed and tagged v${version}.`);

  // 4. Publish only on request: this deploys production.
  if (!publish) {
    io.print("Nothing pushed. To publish:");
    io.print(`  ${pushCommand(version)}`);
    return;
  }
  io.run(pushCommand(version));
  io.print(`Published v${version}: main now deploys it.`);
}

if (import.meta.main) {
  const args = process.argv.slice(2);
  const version = args.find((a) => !a.startsWith("--"));
  if (!version) {
    console.error("usage: bun run release <version> [--publish]");
    process.exit(1);
  }
  const root = new URL("..", import.meta.url).pathname;
  const io: Runner = {
    run(cmd) {
      const loud = /^(bun (install|test|run)|git push)/.test(cmd);
      const p = Bun.spawnSync(["sh", "-c", cmd], {
        cwd: root,
        stdout: loud ? "inherit" : "pipe",
        stderr: "inherit",
      });
      if (p.exitCode !== 0)
        throw new Error(`${cmd} failed (exit ${p.exitCode})`);
      return loud ? "" : p.stdout.toString().trim();
    },
    read: (path) => require("fs").readFileSync(root + path, "utf8"),
    write: (path, content) => require("fs").writeFileSync(root + path, content),
    print: (line) => console.log(line),
  };
  try {
    await release({ version, publish: args.includes("--publish") }, io);
  } catch (error) {
    console.error(`release: ${(error as Error).message}`);
    process.exit(1);
  }
}
