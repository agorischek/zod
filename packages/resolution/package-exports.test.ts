import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

type ModuleCondition = {
  types: string;
  default: string;
};

type PackageExport =
  | string
  | {
      "@zod/source": string;
      import: ModuleCondition;
      require: ModuleCondition;
    };

const packageJson = JSON.parse(
  readFileSync(new URL("../zod/package.json", import.meta.url), "utf8")
) as { exports: Record<string, PackageExport> };

describe("zod package exports", () => {
  it("pairs ESM and CommonJS files with matching declaration formats", () => {
    for (const [subpath, entry] of Object.entries(packageJson.exports)) {
      if (typeof entry === "string" || subpath.includes("*")) {
        continue;
      }

      expect(Object.keys(entry), subpath).toEqual(["@zod/source", "import", "require"]);
      expect(entry.import.types, subpath).toBe(entry.import.default.replace(/\.js$/, ".d.ts"));
      expect(entry.require.types, subpath).toBe(entry.require.default.replace(/\.cjs$/, ".d.cts"));
    }
  });
});
