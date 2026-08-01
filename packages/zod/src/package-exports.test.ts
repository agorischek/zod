import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const packageJson = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));

const publicEntryPoints = [
  ".",
  "./mini",
  "./locales",
  "./v3",
  "./v4",
  "./v4-mini",
  "./v4/mini",
  "./v4/core",
  "./v4/locales",
];

describe("package exports", () => {
  it("uses matching ESM and CommonJS declarations for every concrete entry point", () => {
    const concreteEntryPoints = Object.keys(packageJson.exports).filter(
      (entryPoint) => entryPoint !== "./package.json" && !entryPoint.includes("*")
    );

    expect(concreteEntryPoints).toEqual(publicEntryPoints);

    for (const entryPoint of publicEntryPoints) {
      const conditions = packageJson.exports[entryPoint];

      expect(conditions.import.types).toBe(conditions.import.default.replace(/\.js$/, ".d.ts"));
      expect(conditions.require.types).toBe(conditions.require.default.replace(/\.cjs$/, ".d.cts"));
    }
  });
});
