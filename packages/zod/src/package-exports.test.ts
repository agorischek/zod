import { describe, expect, it } from "vitest";
import packageJson from "../package.json" with { type: "json" };

describe("package exports", () => {
  for (const [subpath, conditions] of Object.entries(packageJson.exports)) {
    if (typeof conditions === "string") continue;

    it(`${subpath} provides a final default condition`, () => {
      expect(conditions.default).toBe(conditions.import);
      expect(Object.keys(conditions).pop()).toBe("default");
    });
  }
});
