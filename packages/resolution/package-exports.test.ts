import { readFileSync } from "node:fs";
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

const packageJsonUrl = new URL("../zod/package.json", import.meta.url);
const packageJson = JSON.parse(readFileSync(packageJsonUrl, "utf8")) as ZodPackageJson;

describe("zod package exports", () => {
  it("provides a default fallback after specialized conditions", () => {
    for (const [subpath, entry] of Object.entries(packageJson.exports)) {
      if (typeof entry === "string") continue;

      const conditions = Object.keys(entry);
      expect(entry.default, subpath).toBe(entry.import);
      expect(conditions[conditions.length - 1], subpath).toBe("default");
    }
  });

  it("keeps source-condition exports aligned with zshy", () => {
    for (const [subpath, source] of Object.entries(packageJson.zshy.exports)) {
      const entry = packageJson.exports[subpath];
      const sourceCondition = typeof entry === "string" ? entry : entry?.["@zod/source"];

      expect(sourceCondition, subpath).toBe(source);
    }
  });
});
