import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const packageJsonPath = fileURLToPath(new URL("../zod/package.json", import.meta.url));
const packageJson = JSON.parse(readFileSync(packageJsonPath, "utf8"));

describe("zod package exports", () => {
  it("resolves documented locale .js imports for both module systems", () => {
    expect(packageJson.exports["./v4/locales/*.js"]).toEqual({
      "@zod/source": "./src/v4/locales/*.ts",
      types: "./v4/locales/*.d.cts",
      import: "./v4/locales/*.js",
      require: "./v4/locales/*.cjs",
    });
    expect(packageJson.zshy.exports["./v4/locales/*.js"]).toBe("./src/v4/locales/*.ts");
  });

  it("keeps the legacy locale wildcard available", () => {
    expect(packageJson.exports).toHaveProperty("./v4/locales/*");
    expect(packageJson.zshy.exports).toHaveProperty("./v4/locales/*");
  });
});
