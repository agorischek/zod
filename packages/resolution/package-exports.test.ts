import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

type ConditionalTarget = {
  types: string;
  default: string;
};

type PublicExport = {
  "@zod/source": string;
  import: ConditionalTarget;
  require: ConditionalTarget;
};

type PackageManifest = {
  exports: Record<string, string | PublicExport>;
};

const packagePath = path.join(path.dirname(fileURLToPath(import.meta.url)), "../zod/package.json");
const manifest = JSON.parse(readFileSync(packagePath, "utf8")) as PackageManifest;

describe("zod package exports", () => {
  it("uses declarations matching each module format", () => {
    const publicExports = Object.entries(manifest.exports).filter(
      (entry): entry is [string, PublicExport] => typeof entry[1] !== "string"
    );

    expect(publicExports.length).toBeGreaterThan(0);

    for (const [subpath, target] of publicExports) {
      expect(target.import, `${subpath} import target`).toEqual({
        types: target.import.default.replace(/\.js$/, ".d.ts"),
        default: target.import.default,
      });
      expect(target.require, `${subpath} require target`).toEqual({
        types: target.require.default.replace(/\.cjs$/, ".d.cts"),
        default: target.require.default,
      });
    }
  });
});
