import { readFileSync } from "node:fs";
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
};

const packageJsonPath = fileURLToPath(new URL("../zod/package.json", import.meta.url));
const packageJson = JSON.parse(readFileSync(packageJsonPath, "utf8")) as {
  exports: Record<string, string | PackageExport>;
};

describe("zod package exports", () => {
  it("pairs each runtime format with its matching declaration format", () => {
    const publicExports = Object.entries(packageJson.exports).filter(([subpath]) => subpath !== "./package.json");

    expect(publicExports).not.toHaveLength(0);
    for (const [subpath, target] of publicExports) {
      expect(target, subpath).not.toBeTypeOf("string");
      if (typeof target === "string") continue;

      expect(target.import.types, subpath).toMatch(/(?:\.d\.ts|\*)$/);
      expect(target.import.default, subpath).toMatch(/(?:\.js|\*)$/);
      expect(target.require.types, subpath).toMatch(/(?:\.d\.cts|\*)$/);
      expect(target.require.default, subpath).toMatch(/(?:\.cjs|\*)$/);
    }
  });
});
