import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

type ConditionalExport = Record<string, string> & {
  import: string;
  default: string;
};

type PackageManifest = {
  exports: Record<string, string | ConditionalExport>;
};

const packagePath = path.join(path.dirname(fileURLToPath(import.meta.url)), "../zod/package.json");
const manifest = JSON.parse(readFileSync(packagePath, "utf8")) as PackageManifest;

describe("zod package boundary", () => {
  it("provides a final ESM fallback for every conditional export", () => {
    let conditionalExportCount = 0;

    for (const target of Object.values(manifest.exports)) {
      if (typeof target === "string") continue;

      conditionalExportCount++;
      expect(target.default).toBe(target.import);
      expect(Object.entries(target).at(-1)).toEqual(["default", target.import]);
    }

    expect(conditionalExportCount).toBeGreaterThan(0);
  });
});
