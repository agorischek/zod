import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

type ExportConditions = Record<string, string>;
interface ZodPackageJson {
  zshy: { exports: Record<string, string> };
  exports: Record<string, string | ExportConditions>;
}

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const packageJson = JSON.parse(
  readFileSync(path.join(__dirname, "..", "zod", "package.json"), "utf8")
) as ZodPackageJson;

describe("zod package exports", () => {
  it("maps canonical locale .js subpaths to each consumer format", () => {
    expect(packageJson.exports["./v4/locales/*.js"]).toEqual({
      "@zod/source": "./src/v4/locales/*.ts",
      types: "./v4/locales/*.d.cts",
      import: "./v4/locales/*.js",
      require: "./v4/locales/*.cjs",
    });
    expect(packageJson.zshy.exports["./v4/locales/*.js"]).toBe("./src/v4/locales/*.ts");
  });

  it("retains the legacy locale wildcard", () => {
    expect(packageJson.exports["./v4/locales/*"]).toEqual({
      "@zod/source": "./src/v4/locales/*",
      types: "./v4/locales/*",
      import: "./v4/locales/*",
      require: "./v4/locales/*",
    });
    expect(packageJson.zshy.exports["./v4/locales/*"]).toBe("./src/v4/locales/*");
  });
});
