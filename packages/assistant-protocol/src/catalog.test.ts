import { describe, expect, it } from "bun:test";
import { CATALOG, toolDef } from "./catalog";
import { DEFAULT_HINTS } from "./errors";

describe("catalog", () => {
  it("has exactly the R1 tools plus folders, git and scenarios", () => {
    expect(CATALOG).toHaveLength(20);
    expect(CATALOG.map((t) => t.name).sort()).toEqual(["analyze_gas", "compile", "create_folder", "create_project", "delete_file", "delete_folder", "edit_file", "get_editor_context", "git_pull", "git_push", "git_status", "lint", "list_files", "list_projects", "move_path", "open_file", "read_file", "run_scenario", "run_tests", "write_file"]);
  });
  it("classifies kinds", () => {
    expect(CATALOG.filter((t) => t.kind === "write").map((t) => t.name).sort()).toEqual(["create_folder", "create_project", "delete_file", "delete_folder", "edit_file", "git_pull", "git_push", "move_path", "write_file"]);
    expect(toolDef("move_path")?.kind).toBe("write");
    expect(toolDef("git_status")?.kind).toBe("read");
    expect(toolDef("run_scenario")?.kind).toBe("read");
    expect(CATALOG.filter((t) => t.kind === "global").map((t) => t.name).sort()).toEqual(["get_editor_context", "list_projects"]);
  });
  it("pins timeouts", () => {
    expect(toolDef("compile")!.timeoutMs).toBe(30_000);
    expect(toolDef("run_tests")!.timeoutMs).toBe(120_000);
    expect(toolDef("read_file")!.timeoutMs).toBe(10_000);
    expect(toolDef("run_scenario")!.timeoutMs).toBe(60_000);
    expect(toolDef("git_push")!.timeoutMs).toBe(300_000);
    expect(toolDef("git_pull")!.timeoutMs).toBe(60_000);
    expect(toolDef("git_status")!.timeoutMs).toBe(30_000);
    expect(toolDef("move_path")!.timeoutMs).toBe(10_000);
  });
  it("git_push needs a non-empty message", () => {
    expect(toolDef("git_push")!.input.safeParse({ project: "p", message: "" }).success).toBe(false);
    expect(toolDef("git_push")!.input.safeParse({ project: "p", message: "m" }).success).toBe(true);
  });
  it("run_scenario caps extraBlocks at 100", () => {
    expect(toolDef("run_scenario")!.input.safeParse({ path: "/p/s.scenario.json", extraBlocks: 101 }).success).toBe(false);
    expect(toolDef("run_scenario")!.input.safeParse({ path: "/p/s.scenario.json", extraBlocks: 0 }).success).toBe(true);
  });
  it("run_scenario describes the v3 scenario format (#49)", () => {
    const d = toolDef("run_scenario")!.description;
    for (const word of ['"version": 3', '"blockheight"', '"recipient"', '"messageArr"', "contractId", "initializers", "runScenario(scenario.transactions)", "Version 2"])
      expect(d).toContain(word);
  });
  it("run_scenario says it reports the contract's map entries (#59)", () => {
    expect(toolDef("run_scenario")!.description).toContain("map entries");
  });
  it("the token hint sends the user to the Studio and never asks for the token", () => {
    expect(DEFAULT_HINTS.git_no_token).toContain("Studio");
    expect(DEFAULT_HINTS.git_no_token).not.toMatch(/paste/i);
  });
  it("the forbidden hint names the token permission, not a moved branch (#65)", () => {
    expect(DEFAULT_HINTS.git_forbidden).toContain("Contents: read and write");
    expect(DEFAULT_HINTS.git_forbidden).toContain("Studio");
    expect(DEFAULT_HINTS.git_forbidden).not.toMatch(/git_pull|paste/i);
  });
  it("rejects unknown keys and relative paths", () => {
    expect(toolDef("read_file")!.input.safeParse({ path: "a.smart.c" }).success).toBe(false);
    expect(toolDef("read_file")!.input.safeParse({ path: "/p/a.smart.c", x: 1 }).success).toBe(false);
    expect(toolDef("read_file")!.input.safeParse({ path: "/p/a.smart.c", from: 2 }).success).toBe(true);
  });
  it("has no wallet, account, network or deploy tool", () => {
    for (const t of CATALOG) expect(t.name).not.toMatch(/wallet|account|passphrase|network|deploy|send|sign/);
  });
  it("create_project promises only what it creates: the contract, no test starter", () => {
    const d = toolDef("create_project")!.description;
    expect(d).not.toMatch(/test/i);
    expect(d).toMatch(/contract/i);
  });
  it("returns undefined for unknown tools", () => {
    expect(toolDef("nope")).toBeUndefined();
  });
});
