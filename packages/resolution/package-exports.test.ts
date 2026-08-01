import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

type ModeTarget = {
  types: string;
  default: string;
};

type ConditionalExport = {
  "@zod/source": string;
  import: ModeTarget;
  require: ModeTarget;
};

type ZodManifest = {
  exports: Record<string, string | ConditionalExport>;
  zshy: {
    exports: Record<string, string>;
  };
};

const packageJsonPath = resolve(import.meta.dirname, "../zod/package.json");
const manifest = JSON.parse(readFileSync(packageJsonPath, "utf8")) as ZodManifest;

const sourceStem = (target: string) => target.replace(/^\.\/src\//, "").replace(/\.ts$/, "");
const buildStem = (target: string) => target.replace(/^\.\//, "").replace(/(?:\.d\.[cm]?ts|\.[cm]?js)$/, "");

describe("zod package exports", () => {
  it("keeps source and published entry points aligned", () => {
    expect(Object.keys(manifest.exports)).toEqual(Object.keys(manifest.zshy.exports));

    for (const [subpath, target] of Object.entries(manifest.exports)) {
      expect(manifest.zshy.exports[subpath]).toBe(typeof target === "string" ? target : target["@zod/source"]);
    }
  });

  it("uses mode-specific declarations for concrete entry points", () => {
    for (const [subpath, target] of Object.entries(manifest.exports)) {
      if (typeof target === "string" || subpath.includes("*")) continue;

      expect(Object.keys(target)).toEqual(["@zod/source", "import", "require"]);
      expect(Object.keys(target.import)).toEqual(["types", "default"]);
      expect(Object.keys(target.require)).toEqual(["types", "default"]);
      expect(target.import.types).toMatch(/\.d\.ts$/);
      expect(target.import.default).toMatch(/\.js$/);
      expect(target.require.types).toMatch(/\.d\.cts$/);
      expect(target.require.default).toMatch(/\.cjs$/);

      const stem = sourceStem(target["@zod/source"]);
      expect(buildStem(target.import.types)).toBe(stem);
      expect(buildStem(target.import.default)).toBe(stem);
      expect(buildStem(target.require.types)).toBe(stem);
      expect(buildStem(target.require.default)).toBe(stem);
    }
  });
});
