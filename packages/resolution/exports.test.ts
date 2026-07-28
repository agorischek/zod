import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const packageJsonPath = path.join(path.dirname(fileURLToPath(import.meta.url)), "../zod/package.json");
const packageJson = JSON.parse(readFileSync(packageJsonPath, "utf8"));

const localeExports = {
  "./v4/locales/*.js": {
    "@zod/source": "./src/v4/locales/*.ts",
    types: "./v4/locales/*.d.cts",
    import: "./v4/locales/*.js",
    require: "./v4/locales/*.js",
  },
  "./v4/locales/*.cjs": {
    "@zod/source": "./src/v4/locales/*.ts",
    types: "./v4/locales/*.d.cts",
    import: "./v4/locales/*.cjs",
    require: "./v4/locales/*.cjs",
  },
};

describe("Zod package exports", () => {
  it("limits locale subpaths to supported JavaScript entry points", () => {
    expect(packageJson.exports["./v4/locales/*"]).toBeUndefined();
    expect(packageJson.exports).toMatchObject(localeExports);
    expect(packageJson.zshy.exports["./v4/locales/*"]).toBeUndefined();
    expect(packageJson.zshy.exports).toMatchObject({
      "./v4/locales/*.js": "./src/v4/locales/*.ts",
      "./v4/locales/*.cjs": "./src/v4/locales/*.ts",
    });
  });
});
