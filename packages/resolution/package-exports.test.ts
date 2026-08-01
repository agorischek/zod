import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

interface ConditionalTarget {
  types: string;
  default: string;
}

interface PublicExport {
  "@zod/source": string;
  import: ConditionalTarget;
  require: ConditionalTarget;
}

interface PackageJson {
  exports: Record<string, string | PublicExport>;
}

const packageJsonPath = fileURLToPath(new URL("../zod/package.json", import.meta.url));
const packageJson: PackageJson = JSON.parse(readFileSync(packageJsonPath, "utf8"));

describe("zod package exports", () => {
  it("uses module-matched declarations for public entry points", () => {
    for (const [subpath, target] of Object.entries(packageJson.exports)) {
      if (typeof target === "string" || subpath.includes("*")) {
        continue;
      }

      expect(target.import.types, `${subpath} import types`).toMatch(/\.d\.ts$/);
      expect(target.import.default, `${subpath} import runtime`).toMatch(/\.js$/);
      expect(target.require.types, `${subpath} require types`).toMatch(/\.d\.cts$/);
      expect(target.require.default, `${subpath} require runtime`).toMatch(/\.cjs$/);

      expect(target.import.types.replace(/\.d\.ts$/, ""), `${subpath} import target`).toBe(
        target.import.default.replace(/\.js$/, "")
      );
      expect(target.require.types.replace(/\.d\.cts$/, ""), `${subpath} require target`).toBe(
        target.require.default.replace(/\.cjs$/, "")
      );
    }
  });
});
