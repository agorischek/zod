import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

type RuntimeTarget = {
  types: string;
  default: string;
};

type PublicExport = {
  "@zod/source": string;
  import: RuntimeTarget;
  require: RuntimeTarget;
};

type PackageMetadata = {
  types: string;
  exports: Record<string, string | PublicExport>;
};

const packagePath = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../zod/package.json");
const packageMetadata = JSON.parse(readFileSync(packagePath, "utf8")) as PackageMetadata;

describe("zod package exports", () => {
  it("pairs ESM and CommonJS entry points with matching declarations", () => {
    expect(packageMetadata.types).toBe("./index.d.cts");

    const explicitRuntimeExports = Object.entries(packageMetadata.exports).filter(
      ([specifier]) => specifier !== "./package.json" && !specifier.includes("*")
    );

    expect(explicitRuntimeExports.map(([specifier]) => specifier)).toEqual([
      ".",
      "./mini",
      "./locales",
      "./v3",
      "./v4",
      "./v4-mini",
      "./v4/mini",
      "./v4/core",
      "./v4/locales",
    ]);

    for (const [specifier, target] of explicitRuntimeExports) {
      if (typeof target === "string") {
        throw new TypeError(`${specifier} must define conditional runtime targets`);
      }

      expect(target, specifier).not.toHaveProperty("types");
      expect(target.import, specifier).toEqual({
        types: target.import.default.replace(/\.js$/, ".d.ts"),
        default: target.import.default,
      });
      expect(target.require, specifier).toEqual({
        types: target.require.default.replace(/\.cjs$/, ".d.cts"),
        default: target.require.default,
      });
    }
  });
});
