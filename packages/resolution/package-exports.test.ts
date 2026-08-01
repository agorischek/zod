import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

type ConditionalTarget = {
  types: string;
  default: string;
};

type PackageExport =
  | string
  | {
      "@zod/source": string;
      import: ConditionalTarget;
      require: ConditionalTarget;
    };

const packageJsonPath = fileURLToPath(new URL("../zod/package.json", import.meta.url));
const packageJson = JSON.parse(readFileSync(packageJsonPath, "utf8")) as {
  exports: Record<string, PackageExport>;
};

describe("zod package exports", () => {
  it("pairs ESM and CommonJS files with matching declarations", () => {
    for (const [subpath, target] of Object.entries(packageJson.exports)) {
      if (typeof target === "string") continue;

      if (subpath.includes("*")) {
        expect(target.import.types).toBe(target.import.default);
        expect(target.require.types).toBe(target.require.default);
        continue;
      }

      expect(target.import.types).toBe(target.import.default.replace(/\.js$/, ".d.ts"));
      expect(target.require.types).toBe(target.require.default.replace(/\.cjs$/, ".d.cts"));
    }
  });
});
