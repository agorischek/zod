import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

type PackageJson = {
  exports: Record<string, unknown>;
  zshy: {
    exports: Record<string, string>;
  };
};

const packageJsonPath = new URL("../zod/package.json", import.meta.url);
const packageJson: PackageJson = JSON.parse(readFileSync(packageJsonPath, "utf8"));

const localeConditions = {
  "@zod/source": "./src/v4/locales/*.ts",
  types: "./v4/locales/*.d.cts",
  import: "./v4/locales/*.js",
  require: "./v4/locales/*.cjs",
};

describe("Zod package exports", () => {
  it("resolves locale subpaths with and without runtime extensions", () => {
    for (const subpath of ["./v4/locales/*", "./v4/locales/*.js", "./v4/locales/*.cjs"]) {
      expect(packageJson.exports[subpath]).toEqual(localeConditions);
      expect(packageJson.zshy.exports[subpath]).toBe("./src/v4/locales/*.ts");
    }
  });
});
