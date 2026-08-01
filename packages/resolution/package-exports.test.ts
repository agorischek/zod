import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

type ConditionalTarget = {
  types: string;
  default: string;
};

type PackageExport = {
  "@zod/source": string;
  import: ConditionalTarget;
  require: ConditionalTarget;
  types: string;
};

type PackageJson = {
  exports: Record<string, string | PackageExport>;
};

const packagePath = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../zod/package.json");
const packageJson = JSON.parse(readFileSync(packagePath, "utf8")) as PackageJson;

describe("zod package exports", () => {
  it("pairs each JavaScript module format with the matching declaration format", () => {
    for (const [subpath, target] of Object.entries(packageJson.exports)) {
      if (typeof target === "string" || subpath.includes("*")) continue;

      expect(target.import, `${subpath} import condition`).toEqual({
        types: target.import.default.replace(/\.js$/, ".d.ts"),
        default: target.import.default,
      });
      expect(target.require, `${subpath} require condition`).toEqual({
        types: target.require.default.replace(/\.cjs$/, ".d.cts"),
        default: target.require.default,
      });
      expect(target.types, `${subpath} legacy types condition`).toBe(target.require.types);
      expect(Object.keys(target), `${subpath} condition order`).toEqual([
        "@zod/source",
        "import",
        "require",
        "types",
      ]);
    }
  });
});
