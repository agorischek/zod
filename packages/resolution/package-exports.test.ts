import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

type ConditionalExport = {
  "@zod/source": string;
  types: string;
  import: string;
  require: string;
  default: string;
};

type PackageManifest = {
  zshy: { exports: Record<string, string> };
  exports: Record<string, string | ConditionalExport>;
};

const packageJsonUrl = new URL("../zod/package.json", import.meta.url);
const manifest: PackageManifest = JSON.parse(readFileSync(packageJsonUrl, "utf8"));

describe("zod package exports", () => {
  it("keeps source and published subpaths synchronized", () => {
    expect(Object.keys(manifest.exports)).toEqual(Object.keys(manifest.zshy.exports));

    for (const [subpath, sourceTarget] of Object.entries(manifest.zshy.exports)) {
      const publishedTarget = manifest.exports[subpath];
      if (typeof publishedTarget === "string") {
        expect(publishedTarget).toBe(sourceTarget);
        continue;
      }

      expect(publishedTarget["@zod/source"]).toBe(sourceTarget);
    }
  });

  it("provides a last-resort ESM target for every code export", () => {
    for (const [subpath, target] of Object.entries(manifest.exports)) {
      if (typeof target === "string") continue;

      expect(Object.keys(target), subpath).toEqual(["@zod/source", "types", "import", "require", "default"]);
      expect(target.default, subpath).toBe(target.import);
    }
  });
});
