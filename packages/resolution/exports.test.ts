import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

type ConditionalExport = Record<string, string>;
type PackageJson = {
  exports: Record<string, string | ConditionalExport>;
};

const packageJson: PackageJson = JSON.parse(
  readFileSync(new URL("../zod/package.json", import.meta.url), "utf8")
);

describe("zod package exports", () => {
  it("provides a default fallback for every conditional export", () => {
    for (const target of Object.values(packageJson.exports)) {
      if (typeof target === "string") continue;

      expect(Object.keys(target)).toEqual(["@zod/source", "types", "import", "require", "default"]);
      expect(target.default).toBe(target.import);
    }
  });
});
