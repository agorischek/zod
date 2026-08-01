import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

type ConditionalExport = {
  "@zod/source": string;
  import: {
    types: string;
    default: string;
  };
  require: {
    types: string;
    default: string;
  };
};

type ZodPackageJson = {
  zshy: {
    exports: Record<string, string>;
  };
  exports: Record<string, string | ConditionalExport>;
};

const packageJson = JSON.parse(
  readFileSync(new URL("../zod/package.json", import.meta.url), "utf8")
) as ZodPackageJson;

describe("zod package exports", () => {
  it("keeps source and published export keys aligned", () => {
    expect(Object.keys(packageJson.exports)).toEqual(Object.keys(packageJson.zshy.exports));
  });

  it("uses declarations matching each module format", () => {
    for (const [subpath, target] of Object.entries(packageJson.exports)) {
      if (typeof target === "string" || subpath.includes("*")) continue;

      expect(target).not.toHaveProperty("types");
      expect(target.import.types).toBe(target.import.default.replace(/\.js$/, ".d.ts"));
      expect(target.require.types).toBe(target.require.default.replace(/\.cjs$/, ".d.cts"));
    }
  });
});
