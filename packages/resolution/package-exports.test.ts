import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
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
  exports: Record<string, string | ConditionalExport>;
  zshy: {
    exports: Record<string, string>;
  };
};

const packageJsonPath = fileURLToPath(new URL("../zod/package.json", import.meta.url));
const packageJson = JSON.parse(readFileSync(packageJsonPath, "utf8")) as ZodPackageJson;

describe("Zod package exports", () => {
  it("pairs each runtime with declarations of the same module format", () => {
    expect(Object.keys(packageJson.exports)).toEqual(Object.keys(packageJson.zshy.exports));

    for (const [subpath, target] of Object.entries(packageJson.exports)) {
      if (typeof target === "string") {
        expect(subpath).toBe("./package.json");
        expect(target).toBe(packageJson.zshy.exports[subpath]);
        continue;
      }

      expect(target["@zod/source"]).toBe(packageJson.zshy.exports[subpath]);
      expect(target.import.types).toBe(target.import.default.replace(/\.js$/, ".d.ts"));
      expect(target.require.types).toBe(target.require.default.replace(/\.cjs$/, ".d.cts"));
    }
  });
});
