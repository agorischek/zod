import { readFileSync } from "node:fs";
import { expect, test } from "vitest";

type RuntimeExport = Record<"@zod/source" | "types" | "import" | "require" | "default", string>;
type PackageManifest = {
  zshy: { exports: Record<string, string> };
  exports: Record<string, string | RuntimeExport>;
};

const packageJson: PackageManifest = JSON.parse(
  readFileSync(new URL("../zod/package.json", import.meta.url), "utf8")
);

test("published exports preserve source entries and provide complete runtime fallbacks", () => {
  expect(Object.keys(packageJson.exports)).toEqual(Object.keys(packageJson.zshy.exports));

  for (const [subpath, target] of Object.entries(packageJson.exports)) {
    const sourceTarget = packageJson.zshy.exports[subpath];
    expect(sourceTarget).toBeDefined();

    if (typeof target === "string") {
      expect(target).toBe(sourceTarget);
      continue;
    }

    expect(Object.keys(target)).toEqual(["@zod/source", "types", "import", "require", "default"]);
    expect(target["@zod/source"]).toBe(sourceTarget);
    expect(target.default).toBe(target.import);
  }
});
