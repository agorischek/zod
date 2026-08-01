import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

type ExportConditions = {
  "@zod/source": string;
  types: string;
  import: string;
  require: string;
  default: string;
};

type PackageManifest = {
  exports: Record<string, string | ExportConditions>;
  zshy: {
    exports: Record<string, string>;
  };
};

const manifestPath = fileURLToPath(new URL("../zod/package.json", import.meta.url));
const packageJson: PackageManifest = JSON.parse(readFileSync(manifestPath, "utf8"));

describe("zod package boundary", () => {
  it("provides an ESM fallback for every conditional runtime export", () => {
    for (const [subpath, target] of Object.entries(packageJson.exports)) {
      if (typeof target === "string") continue;

      expect(target.default, `${subpath} default condition`).toBe(target.import);
    }
  });

  it("keeps source and published subpath exports in sync", () => {
    expect(Object.keys(packageJson.exports).sort()).toEqual(Object.keys(packageJson.zshy.exports).sort());

    for (const [subpath, source] of Object.entries(packageJson.zshy.exports)) {
      const target = packageJson.exports[subpath];
      if (typeof target === "string") {
        expect(target, subpath).toBe(source);
      } else {
        expect(target?.["@zod/source"], subpath).toBe(source);
      }
    }
  });
});
