import { describe, expect, it } from "vitest";
import packageJson from "../zod/package.json" with { type: "json" };

describe("Zod package exports", () => {
  it("pairs ESM and CommonJS runtimes with matching declarations", () => {
    for (const [specifier, target] of Object.entries(packageJson.exports)) {
      if (specifier === "./package.json" || specifier.endsWith("/*") || typeof target === "string") {
        continue;
      }

      expect(target.import.types).toMatch(/\.d\.ts$/);
      expect(target.import.default).toMatch(/\.js$/);
      expect(target.require.types).toMatch(/\.d\.cts$/);
      expect(target.require.default).toMatch(/\.cjs$/);
    }
  });
});
