import { describe, expect, test } from "bun:test";
import { parseConfig, publicUrl } from "./config";

describe("parseConfig", () => {
  test("defaults: port 6880 on loopback, opens the browser", () => {
    expect(parseConfig([], {})).toEqual({
      port: 6880,
      host: "127.0.0.1",
      open: true,
    });
  });
  test("--port and --host, separate or inline", () => {
    expect(parseConfig(["--port", "7000", "--host", "0.0.0.0"], {})).toEqual({
      port: 7000,
      host: "0.0.0.0",
      open: true,
    });
    expect(parseConfig(["--port=7001", "--host=::"], {})).toEqual({
      port: 7001,
      host: "::",
      open: true,
    });
  });
  test("PORT and HOST env, flags win", () => {
    expect(parseConfig([], { PORT: "7002", HOST: "0.0.0.0" })).toEqual({
      port: 7002,
      host: "0.0.0.0",
      open: true,
    });
    expect(parseConfig(["--port", "7003"], { PORT: "7002" }).port).toBe(7003);
    expect(parseConfig([], { PORT: "" }).port).toBe(6880);
  });
  test("--no-open", () => {
    expect(parseConfig(["--no-open"], {}).open).toBe(false);
  });
  test("rejects bad and reserved ports, missing values and unknown options", () => {
    for (const port of ["6876", "6877", "6890", "abc", "12.5", "0", "70000"]) {
      expect(() => parseConfig(["--port", port], {})).toThrow();
    }
    expect(() => parseConfig(["--port"], {})).toThrow();
    expect(() => parseConfig(["--port", "--no-open"], {})).toThrow();
    expect(() => parseConfig(["--host="], {})).toThrow();
    expect(() => parseConfig(["--verbose"], {})).toThrow();
  });
});

describe("publicUrl", () => {
  test("loopback and wildcard binds are shown as localhost", () => {
    expect(publicUrl({ host: "127.0.0.1", port: 6880 })).toBe(
      "http://localhost:6880",
    );
    expect(publicUrl({ host: "::1", port: 6880 })).toBe(
      "http://localhost:6880",
    );
    expect(publicUrl({ host: "0.0.0.0", port: 7000 })).toBe(
      "http://localhost:7000",
    );
  });
  test("other hosts are shown as given, IPv6 in brackets", () => {
    expect(publicUrl({ host: "192.168.1.5", port: 6880 })).toBe(
      "http://192.168.1.5:6880",
    );
    expect(publicUrl({ host: "fe80::1", port: 6880 })).toBe(
      "http://[fe80::1]:6880",
    );
  });
});
