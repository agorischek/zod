import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const packageJson = JSON.parse(
  readFileSync(fileURLToPath(new URL("../zod/package.json", import.meta.url)), "utf8")
);

describe("Zod package exports", () => {
  it("routes JavaScript locale subpaths to each module format", () => {
    expect(packageJson.exports["./v4/locales/*.js"]).toEqual({
      "@zod/source": "./src/v4/locales/*.ts",
      types: "./v4/locales/*.d.cts",
      import: "./v4/locales/*.js",
      require: "./v4/locales/*.cjs",
    });
    expect(packageJson.zshy.exports["./v4/locales/*.js"]).toBe("./src/v4/locales/*.ts");
  });

  it("preserves the legacy locale wildcard", () => {
    expect(packageJson.exports["./v4/locales/*"]).toEqual({
      "@zod/source": "./src/v4/locales/*",
      types: "./v4/locales/*",
      import: "./v4/locales/*",
      require: "./v4/locales/*",
    });
  });
});
