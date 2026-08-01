import { describe, expect, it } from "vitest";
import zodPackage from "../zod/package.json";

const entrypoints = [
  ".",
  "./mini",
  "./locales",
  "./v3",
  "./v4",
  "./v4-mini",
  "./v4/mini",
  "./v4/core",
  "./v4/locales",
] as const;

describe("zod package exports", () => {
  it.each(entrypoints)("pairs %s runtime files with matching module declarations", (entrypoint) => {
    const conditions = zodPackage.exports[entrypoint];

    expect(Object.keys(conditions.import)).toEqual(["types", "default"]);
    expect(conditions.import.types).toBe(conditions.import.default.replace(/\.js$/, ".d.ts"));
    expect(Object.keys(conditions.require)).toEqual(["types", "default"]);
    expect(conditions.require.types).toBe(conditions.require.default.replace(/\.cjs$/, ".d.cts"));
  });
});
