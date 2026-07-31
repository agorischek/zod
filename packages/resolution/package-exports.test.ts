import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

type ConditionalTarget = {
  types: string;
  default: string;
};

type PublicExport = {
  "@zod/source": string;
  import: ConditionalTarget;
  require: ConditionalTarget;
};

type ZodPackageJson = {
  exports: Record<string, string | PublicExport>;
};

const packageJson = JSON.parse(
  readFileSync(new URL("../zod/package.json", import.meta.url), "utf8")
) as ZodPackageJson;

const explicitPublicExports = Object.entries(packageJson.exports).filter(
  ([subpath]) => subpath !== "./package.json" && !subpath.includes("*")
);

describe("zod package exports", () => {
  it("pairs each explicit runtime export with matching module declarations", () => {
    expect(explicitPublicExports.length).toBeGreaterThan(0);

    for (const [subpath, target] of explicitPublicExports) {
      expect(target, subpath).not.toBeTypeOf("string");
      if (typeof target === "string") {
        throw new TypeError(`${subpath} must use conditional exports`);
      }

      expect(Object.keys(target.import), subpath).toEqual(["types", "default"]);
      expect(Object.keys(target.require), subpath).toEqual(["types", "default"]);
      expect(target["@zod/source"], subpath).toMatch(/^\.\/src\/.+\.ts$/);
      expect(target.import.types, subpath).toBe(target.import.default.replace(/\.js$/, ".d.ts"));
      expect(target.require.types, subpath).toBe(target.require.default.replace(/\.cjs$/, ".d.cts"));
    }
  });
});
