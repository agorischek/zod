import { describe, expect, it } from "vitest";
import packageJson from "../zod/package.json" with { type: "json" };

describe("zod package exports", () => {
  it("keeps package metadata private behind the locale wildcard", () => {
    expect(packageJson.exports["./package.json"]).toBe("./package.json");
    expect(packageJson.exports["./v4/locales/package.json"]).toBeNull();
    expect(packageJson.exports["./v4/locales/*"]).toEqual({
      "@zod/source": "./src/v4/locales/*",
      types: "./v4/locales/*",
      import: "./v4/locales/*",
      require: "./v4/locales/*",
    });
  });
});
