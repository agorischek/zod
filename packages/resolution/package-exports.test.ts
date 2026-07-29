import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

type ConditionalExport = Record<string, string>;
type PackageManifest = {
  exports: Record<string, string | ConditionalExport>;
};

const manifestPath = fileURLToPath(new URL("../zod/package.json", import.meta.url));
const manifest: PackageManifest = JSON.parse(readFileSync(manifestPath, "utf8"));

describe("zod package exports", () => {
  it("provides a default fallback for every conditional runtime export", () => {
    for (const [subpath, target] of Object.entries(manifest.exports)) {
      if (typeof target === "string") continue;

      expect(Object.keys(target), subpath).toEqual(["@zod/source", "types", "import", "require", "default"]);
      expect(target.default, subpath).toBe(target.import);
    }
  });
});
