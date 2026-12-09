import { extractToolCommand } from "./toolActivity.ts";
import { describe, expect, it } from "vite-plus/test";

import { classifyToolActivity, mergeToolActivityData } from "./toolActivity.ts";

describe("toolActivity", () => {
  it("classifies from kind and toolName without sniffing titles", () => {
    expect(classifyToolActivity({ data: { kind: "read" } })).toBe("read");
    expect(classifyToolActivity({ data: { toolName: "Grep" } })).toBe("search");
    expect(classifyToolActivity({ data: { toolName: "Read" } })).toBe("read");
    for (const toolName of ["github.read_file", "mongodb.find", "mcp__github__read_file"]) {
      expect(classifyToolActivity({ data: { toolName } })).toBe("other");
    }
    expect(classifyToolActivity({ title: "Find", data: {} })).toBe("other");
  });

  it("keeps the previous rawInput when a later update is empty and replaces it otherwise", () => {
    expect(
      mergeToolActivityData({ rawInput: { path: "src/a.ts" } }, { rawInput: {}, kind: "read" }),
    ).toEqual({
      rawInput: { path: "src/a.ts" },
      kind: "read",
    });
    expect(
      mergeToolActivityData({ rawInput: { path: "src/a.ts" } }, { rawInput: { startLine: 4 } }),
    ).toEqual({ rawInput: { startLine: 4 } });
  });
});

describe("provider command inputs", () => {
  it("extracts command aliases and executable arguments from provider input", () => {
    expect(extractToolCommand({ rawInput: { cmd: "vp test run session.test.ts" } })).toBe(
      "vp test run session.test.ts",
    );
    expect(
      extractToolCommand({ rawInput: { executable: "vp", args: ["test", "run", "two words.ts"] } }),
    ).toBe('vp test run "two words.ts"');
  });
});
