import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

type ConditionalExport = {
  "@zod/source": string;
  types: string;
  import: string;
  require: string;
  default: string;
};

type ZodPackageJson = {
  exports: Record<string, string | ConditionalExport>;
  zshy: {
    exports: Record<string, string>;
  };
};

const packageJsonPath = fileURLToPath(new URL("../package.json", import.meta.url));
const packageJson = JSON.parse(readFileSync(packageJsonPath, "utf8")) as ZodPackageJson;
const conditionOrder = ["@zod/source", "types", "import", "require", "default"];

describe("zod package boundary", () => {
  it("keeps source and published subpath exports aligned", () => {
    expect(Object.keys(packageJson.exports)).toEqual(Object.keys(packageJson.zshy.exports));

    for (const [subpath, sourceTarget] of Object.entries(packageJson.zshy.exports)) {
      const publishedTarget = packageJson.exports[subpath];

      if (subpath === "./package.json") {
        expect(publishedTarget).toBe(sourceTarget);
        continue;
      }

      expect(publishedTarget).toBeTypeOf("object");
      if (typeof publishedTarget !== "object") {
        throw new Error(`Expected ${subpath} to use conditional exports`);
      }

      expect(Object.keys(publishedTarget)).toEqual(conditionOrder);
      expect(publishedTarget["@zod/source"]).toBe(sourceTarget);
      expect(publishedTarget.default).toBe(publishedTarget.import);
    }
  });
});
