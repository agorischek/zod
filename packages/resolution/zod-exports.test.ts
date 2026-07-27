import { readFileSync } from "node:fs";
import { expect, test } from "vitest";

type ZodPackageJson = {
  zshy: {
    exports: Record<string, string>;
  };
  exports: Record<string, string | Record<string, string>>;
};

const packageJson: ZodPackageJson = JSON.parse(
  readFileSync(new URL("../zod/package.json", import.meta.url), "utf8")
);

const localeSubpath = "./v4/locales/*";

test("wildcard locale exports include resolvable file extensions", () => {
  expect(packageJson.zshy.exports[localeSubpath]).toBe("./src/v4/locales/*.ts");
  expect(packageJson.exports[localeSubpath]).toEqual({
    "@zod/source": "./src/v4/locales/*.ts",
    types: "./v4/locales/*.d.cts",
    import: "./v4/locales/*.js",
    require: "./v4/locales/*.cjs",
  });
});
