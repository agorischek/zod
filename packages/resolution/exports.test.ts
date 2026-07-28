import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

type ConditionalTarget = {
  types: string;
  default: string;
};

type ExportTarget = {
  "@zod/source": string;
  import: ConditionalTarget;
  require: ConditionalTarget;
};

type PackageManifest = {
  zshy: { exports: Record<string, string> };
  exports: Record<string, string | ExportTarget>;
};

const packageJsonPath = fileURLToPath(new URL("../zod/package.json", import.meta.url));
const manifest = JSON.parse(readFileSync(packageJsonPath, "utf8")) as PackageManifest;

describe("Zod package exports", () => {
  it("pairs each explicit runtime target with its module-specific declarations", () => {
    const explicitExports = Object.entries(manifest.exports).filter(([subpath]) => !subpath.includes("*"));

    for (const [subpath, target] of explicitExports) {
      if (typeof target === "string") {
        continue;
      }

      expect(target["@zod/source"]).toBe(manifest.zshy.exports[subpath]);
      expect(target.import.default).toMatch(/\.js$/);
      expect(target.import.types).toBe(target.import.default.replace(/\.js$/, ".d.ts"));
      expect(target.require.default).toMatch(/\.cjs$/);
      expect(target.require.types).toBe(target.require.default.replace(/\.cjs$/, ".d.cts"));
    }
  });
});
