import { describe, expect, it } from "vitest";
import packageJson from "../zod/package.json" with { type: "json" };

describe("zod package exports", () => {
  it("provides an ESM default fallback for every runtime entry", () => {
    for (const [subpath, target] of Object.entries(packageJson.exports)) {
      if (typeof target === "string") {
        continue;
      }

      expect(target.default, subpath).toBe(target.import);
    }
  });
});
