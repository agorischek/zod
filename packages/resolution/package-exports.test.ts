import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

interface ConditionalExport {
  "@zod/source": string;
  types: string;
  import: string;
  require: string;
  default: string;
}

interface PackageManifest {
  exports: Record<string, string | ConditionalExport>;
  zshy: {
    exports: Record<string, string>;
  };
}

const manifest = JSON.parse(
  readFileSync(new URL("../zod/package.json", import.meta.url), "utf8")
) as PackageManifest;

const conditionalExports = Object.entries(manifest.exports).filter(
  (entry): entry is [string, ConditionalExport] => typeof entry[1] !== "string"
);

describe("zod package exports", () => {
  it("keeps source and published subpaths aligned", () => {
    expect(Object.keys(manifest.exports)).toEqual(Object.keys(manifest.zshy.exports));

    for (const [subpath, target] of conditionalExports) {
      expect(target["@zod/source"]).toBe(manifest.zshy.exports[subpath]);
    }
  });

  it("provides an ordered default fallback for every conditional export", () => {
    for (const [, target] of conditionalExports) {
      expect(Object.keys(target)).toEqual(["@zod/source", "types", "import", "require", "default"]);
      expect(target.default).toBe(target.import);
    }
  });
});
