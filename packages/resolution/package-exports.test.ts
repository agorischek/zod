import { describe, expect, it } from "vitest";
import packageJson from "../zod/package.json" with { type: "json" };

const wildcardExport = "./v4/locales/*";

describe("zod package exports", () => {
  it("keeps build and package entry points in sync", () => {
    expect(Object.keys(packageJson.exports)).toEqual(Object.keys(packageJson.zshy.exports));
  });

  it("pairs each runtime with declarations of the same module format", () => {
    for (const [subpath, exportConfig] of Object.entries(packageJson.exports)) {
      if (typeof exportConfig === "string" || subpath === wildcardExport) {
        continue;
      }

      expect(exportConfig.import.types).toBe(exportConfig.import.default.replace(/\.js$/, ".d.ts"));
      expect(exportConfig.require.types).toBe(exportConfig.require.default.replace(/\.cjs$/, ".d.cts"));
    }
  });
});
