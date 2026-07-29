import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

type ExportConditions = Record<string, string>;
type PackageManifest = {
  exports: Record<string, string | ExportConditions>;
  zshy: {
    exports: Record<string, string>;
  };
};

const packageJson: PackageManifest = JSON.parse(
  readFileSync(new URL("../zod/package.json", import.meta.url), "utf8")
);

describe("zod package exports", () => {
  it("keeps source and runtime exports aligned with a default fallback", () => {
    expect(Object.keys(packageJson.exports)).toEqual(Object.keys(packageJson.zshy.exports));

    for (const [subpath, builtExport] of Object.entries(packageJson.exports)) {
      const sourceExport = packageJson.zshy.exports[subpath];

      if (subpath === "./package.json") {
        expect(builtExport).toBe(sourceExport);
        continue;
      }
      if (typeof builtExport === "string") {
        throw new Error(`Expected conditional export for ${subpath}`);
      }

      expect(Object.keys(builtExport)).toEqual(["@zod/source", "types", "import", "require", "default"]);
      expect(builtExport["@zod/source"]).toBe(sourceExport);
      expect(builtExport.default).toBe(builtExport.import);
    }
  });
});
