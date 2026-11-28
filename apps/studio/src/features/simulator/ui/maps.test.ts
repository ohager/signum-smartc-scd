import { describe, it, expect } from "bun:test";
import { groupMaps, mapEntryKey } from "./maps";

describe("groupMaps", () => {
  it("groups by key1 and sorts both keys numerically, not as text", () => {
    const groups = groupMaps([
      { k1: "10", k2: "3", value: "a" },
      { k1: "2", k2: "20", value: "b" },
      { k1: "2", k2: "3", value: "c" },
      { k1: "18446744073709551615", k2: "1", value: "d" },
    ]);
    expect(groups.map((g) => g.k1)).toEqual(["2", "10", "18446744073709551615"]);
    expect(groups[0]!.entries.map((e) => e.k2)).toEqual(["3", "20"]);
  });

  it("is empty for no entries", () => {
    expect(groupMaps([])).toEqual([]);
  });
});

describe("mapEntryKey", () => {
  it("identifies an entry by both keys, for change tracking", () => {
    expect(mapEntryKey({ k1: "1", k2: "2", value: "x" })).toBe("1:2");
  });
});
