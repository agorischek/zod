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
  zshy: {
    exports: Record<string, string>;
  };
  exports: Record<string, string | ConditionalExport>;
};

const manifest = JSON.parse(
  readFileSync(new URL("../zod/package.json", import.meta.url), "utf8")
) as PackageManifest;

const conditionalExports = Object.entries(manifest.exports).filter(
  (entry): entry is [string, ConditionalExport] => typeof entry[1] !== "string"
);

describe("zod package exports", () => {
  it("provides a final default fallback for every conditional export", () => {
    for (const [subpath, conditions] of conditionalExports) {
      const conditionNames = Object.keys(conditions);
      expect(conditionNames[conditionNames.length - 1], subpath).toBe("default");
      expect(conditions.default, subpath).toBe(conditions.import);
    }
  });

  it("keeps build source entries aligned with published exports", () => {
    expect(Object.keys(manifest.zshy.exports)).toEqual(Object.keys(manifest.exports));

    for (const [subpath, sourceTarget] of Object.entries(manifest.zshy.exports)) {
      const publishedTarget = manifest.exports[subpath];
      const publishedSource =
        typeof publishedTarget === "string" ? publishedTarget : publishedTarget?.["@zod/source"];
      expect(publishedSource, subpath).toBe(sourceTarget);
    }
  });
});
