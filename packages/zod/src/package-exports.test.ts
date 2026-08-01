import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

type ConditionalExport = {
  "@zod/source": string;
  types: string;
  import: string;
  require: string;
};

type PackageJson = {
  zshy: { exports: Record<string, string> };
  exports: Record<string, string | ConditionalExport>;
};

const packageJson = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8")) as PackageJson;

const localeExport = {
  "@zod/source": "./src/v4/locales/*.ts",
  types: "./v4/locales/*.d.cts",
  import: "./v4/locales/*.js",
  require: "./v4/locales/*.cjs",
};

describe("package exports", () => {
  it("resolves locale subpaths to files while preserving explicit .js imports", () => {
    expect(packageJson.zshy.exports["./v4/locales/*"]).toBe("./src/v4/locales/*.ts");
    expect(packageJson.zshy.exports["./v4/locales/*.js"]).toBe("./src/v4/locales/*.ts");
    expect(packageJson.exports["./v4/locales/*"]).toEqual(localeExport);
    expect(packageJson.exports["./v4/locales/*.js"]).toEqual(localeExport);
  });
});
