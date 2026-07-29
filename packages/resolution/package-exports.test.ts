import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

type RuntimeExport = {
  "@zod/source": string;
  types: string;
  import: string;
  require: string;
  default: string;
};

type ZodPackage = {
  exports: Record<string, string | RuntimeExport>;
};

const packageJsonUrl = new URL("../zod/package.json", import.meta.url);
const zodPackage = JSON.parse(readFileSync(packageJsonUrl, "utf8")) as ZodPackage;

describe("zod package exports", () => {
  it("provides an ESM default fallback for every runtime export", () => {
    for (const [subpath, target] of Object.entries(zodPackage.exports)) {
      if (typeof target === "string") continue;

      expect(target.default, `${subpath} default export`).toBe(target.import);
      expect(Object.keys(target).at(-1), `${subpath} condition order`).toBe("default");
    }
  });
});
