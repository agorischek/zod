import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

type ConditionalExport = Record<"@zod/source" | "types" | "import" | "require", string>;
type PackageExport = string | ConditionalExport;

interface ZodPackageJson {
  exports: Record<string, PackageExport>;
  zshy: {
    exports: Record<string, string>;
  };
}

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const packageJsonPath = path.join(__dirname, "../zod/package.json");
const packageJson = JSON.parse(readFileSync(packageJsonPath, "utf8")) as ZodPackageJson;

describe("Zod package boundary", () => {
  it("keeps zshy source exports aligned with published npm exports", () => {
    expect(Object.keys(packageJson.exports)).toEqual(Object.keys(packageJson.zshy.exports));

    for (const [subpath, sourceTarget] of Object.entries(packageJson.zshy.exports)) {
      const publishedTarget = packageJson.exports[subpath];

      if (subpath === "./package.json") {
        expect(publishedTarget).toBe(sourceTarget);
        continue;
      }

      expect(typeof publishedTarget).toBe("object");
      const conditions = publishedTarget as ConditionalExport;
      const outputTarget = sourceTarget.replace("./src/", "./").replace(/\.ts$/, "");

      expect(conditions["@zod/source"]).toBe(sourceTarget);
      if (outputTarget.endsWith("*")) {
        expect(conditions.types).toBe(outputTarget);
        expect(conditions.import).toBe(outputTarget);
        expect(conditions.require).toBe(outputTarget);
      } else {
        expect(conditions.types).toBe(`${outputTarget}.d.cts`);
        expect(conditions.import).toBe(`${outputTarget}.js`);
        expect(conditions.require).toBe(`${outputTarget}.cjs`);
      }
    }
  });
});
