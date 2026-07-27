import { describe, expect, it } from "vitest";
import packageJson from "../package.json" with { type: "json" };

const conditionOrder = ["@zod/source", "types", "import", "require", "default"] as const;
type ExportConditions = Record<(typeof conditionOrder)[number], string>;

const sourceExports: Record<string, string> = packageJson.zshy.exports;
const publishedExports: Record<string, string | ExportConditions> = packageJson.exports;

describe("package exports", () => {
  it("keeps source and published entry points aligned with a default fallback", () => {
    expect(Object.keys(publishedExports)).toEqual(Object.keys(sourceExports));

    for (const [subpath, sourceTarget] of Object.entries(sourceExports)) {
      const publishedTarget = publishedExports[subpath];
      if (subpath === "./package.json") {
        expect(publishedTarget).toBe(sourceTarget);
        continue;
      }
      if (typeof publishedTarget !== "object") {
        throw new Error(`Expected conditional exports for ${subpath}`);
      }

      expect(Object.keys(publishedTarget)).toEqual(conditionOrder);
      expect(publishedTarget["@zod/source"]).toBe(sourceTarget);
      expect(publishedTarget.default).toBe(publishedTarget.import);

      if (sourceTarget.endsWith("/*")) {
        expect(new Set(Object.values(publishedTarget))).toEqual(new Set([sourceTarget]));
        continue;
      }

      const buildTarget = sourceTarget.replace("./src", ".").replace(/\.ts$/, "");
      expect(publishedTarget.types).toBe(`${buildTarget}.d.cts`);
      expect(publishedTarget.import).toBe(`${buildTarget}.js`);
      expect(publishedTarget.require).toBe(`${buildTarget}.cjs`);
    }
  });
});
