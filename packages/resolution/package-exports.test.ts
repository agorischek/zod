import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

type ConditionalExport = {
  "@zod/source": string;
  import: { types: string; default: string };
  require: { types: string; default: string };
};

const packageJson = JSON.parse(readFileSync(new URL("../zod/package.json", import.meta.url), "utf8")) as {
  exports: Record<string, string | ConditionalExport>;
};

describe("zod package exports", () => {
  it("pairs each runtime format with matching declarations", () => {
    const entrypoints = Object.entries(packageJson.exports).filter(
      ([subpath]) => subpath !== "./package.json" && !subpath.includes("*")
    );

    expect(entrypoints).toHaveLength(9);

    for (const [subpath, target] of entrypoints) {
      if (typeof target === "string") {
        throw new TypeError(`${subpath} must use conditional exports`);
      }

      expect(target["@zod/source"], subpath).toMatch(/^\.\/src\/.+\.ts$/);
      expect(target.import.types, subpath).toBe(target.import.default.replace(/\.js$/, ".d.ts"));
      expect(target.require.types, subpath).toBe(target.require.default.replace(/\.cjs$/, ".d.cts"));
    }
  });
});
