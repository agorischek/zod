import { describe, expect, it } from "vitest";
import packageJson from "../zod/package.json";

describe("zod package exports", () => {
  it("provides module-specific declarations for every code export", () => {
    for (const [subpath, target] of Object.entries(packageJson.exports)) {
      if (subpath === "./package.json") {
        continue;
      }

      expect(target).not.toHaveProperty("types");
      expect(target).toHaveProperty("import.types");
      expect(target).toHaveProperty("import.default");
      expect(target).toHaveProperty("require.types");
      expect(target).toHaveProperty("require.default");

      if (typeof target === "string") {
        throw new TypeError(`Expected ${subpath} to be a conditional export`);
      }

      expect(target.import.types).toMatch(/(?:\.d\.ts|\/\*)$/);
      expect(target.import.default).toMatch(/(?:\.js|\/\*)$/);
      expect(target.require.types).toMatch(/(?:\.d\.cts|\/\*)$/);
      expect(target.require.default).toMatch(/(?:\.cjs|\/\*)$/);
    }
  });
});
