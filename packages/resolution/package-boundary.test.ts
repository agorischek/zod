import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

type ConditionalExport = {
  "@zod/source": string;
  types: string;
  import: string;
  require: string;
  default: string;
};

type ZodPackageJson = {
  exports: Record<string, string | ConditionalExport>;
  zshy: {
    exports: Record<string, string>;
  };
};

const zodRoot = path.resolve(import.meta.dirname, "../zod");
const packageJson = JSON.parse(readFileSync(path.join(zodRoot, "package.json"), "utf8")) as ZodPackageJson;

describe("zod package boundary", () => {
  it("provides an ESM default fallback without changing source entry points", () => {
    for (const [subpath, target] of Object.entries(packageJson.exports)) {
      const sourceTarget = packageJson.zshy.exports[subpath];

      if (typeof target === "string") {
        expect(target, subpath).toBe(sourceTarget);
        continue;
      }

      expect(target.default, subpath).toBe(target.import);
      expect(target["@zod/source"], subpath).toBe(sourceTarget);
    }
  });
});
