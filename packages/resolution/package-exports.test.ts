import packageJson from "../zod/package.json";
import { describe, expect, it } from "vitest";

describe("zod package exports", () => {
  it("pairs ESM and CommonJS entry points with matching declarations", () => {
    for (const [subpath, target] of Object.entries(packageJson.exports)) {
      if (typeof target === "string" || typeof target.import === "string" || typeof target.require === "string") {
        continue;
      }

      expect(target.import, `${subpath} import condition`).toEqual({
        types: target.import.default.replace(/\.js$/, ".d.ts"),
        default: target.import.default,
      });
      expect(target.require, `${subpath} require condition`).toEqual({
        types: target.require.default.replace(/\.cjs$/, ".d.cts"),
        default: target.require.default,
      });
    }
  });
});
