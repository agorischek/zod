import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

interface ConditionalTarget {
  types: string;
  default: string;
}

interface ExportTarget {
  "@zod/source"?: string;
  import: ConditionalTarget;
  require: ConditionalTarget;
}

interface PackageManifest {
  exports: Record<string, string | ExportTarget>;
  zshy: {
    exports: Record<string, string>;
  };
}

const packagePath = path.join(path.dirname(fileURLToPath(import.meta.url)), "../zod/package.json");
const manifest: PackageManifest = JSON.parse(readFileSync(packagePath, "utf8"));

describe("zod package exports", () => {
  it("keeps generated exports aligned with source exports", () => {
    expect(Object.keys(manifest.exports)).toEqual(Object.keys(manifest.zshy.exports));
  });

  it("provides module-matched declarations for every code export", () => {
    for (const [subpath, target] of Object.entries(manifest.exports)) {
      if (typeof target === "string") continue;

      const isPattern = subpath.includes("*");
      expect(target.import.types, `${subpath} import types`).toMatch(isPattern ? /\*$/ : /\.d\.ts$/);
      expect(target.import.default, `${subpath} import runtime`).toMatch(/(?:\.js|\*)$/);
      expect(target.require.types, `${subpath} require types`).toMatch(isPattern ? /\*$/ : /\.d\.cts$/);
      expect(target.require.default, `${subpath} require runtime`).toMatch(/(?:\.cjs|\*)$/);
    }
  });
});
