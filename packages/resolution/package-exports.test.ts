import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

type ConditionalExport = Record<string, string>;
type PackageManifest = {
  exports: Record<string, string | ConditionalExport>;
  zshy: { exports: Record<string, string> };
};

const packagePath = path.join(path.dirname(fileURLToPath(import.meta.url)), "../zod/package.json");
const manifest = JSON.parse(readFileSync(packagePath, "utf8")) as PackageManifest;

describe("zod package exports", () => {
  it("keeps npm and source entrypoints aligned", () => {
    expect(Object.keys(manifest.exports)).toEqual(Object.keys(manifest.zshy.exports));
  });

  it("provides a last-resort ESM target for every runtime entrypoint", () => {
    for (const [subpath, entrypoint] of Object.entries(manifest.exports)) {
      if (typeof entrypoint === "string") continue;

      expect(Object.keys(entrypoint), subpath).toEqual(["@zod/source", "types", "import", "require", "default"]);
      expect(entrypoint.default, subpath).toBe(entrypoint.import);
    }
  });
});
