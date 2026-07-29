import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

type ConditionalExport = {
  "@zod/source": string;
  types: string;
  import: string;
  require: string;
};

type ZodPackageJson = {
  exports: Record<string, string | ConditionalExport>;
  zshy: {
    exports: Record<string, string>;
  };
};

const packageJson = JSON.parse(
  readFileSync(new URL("../zod/package.json", import.meta.url), "utf8")
) as ZodPackageJson;

describe("Zod locale package exports", () => {
  it("keeps extensionless and extensionful locale subpaths format-safe", () => {
    expect(packageJson.zshy.exports).toMatchObject({
      "./v4/locales/*.js": "./src/v4/locales/*.ts",
      "./v4/locales/*.cjs": "./src/v4/locales/*.ts",
      "./v4/locales/*": "./src/v4/locales/*",
    });

    expect(packageJson.exports).toMatchObject({
      "./v4/locales/*.js": {
        "@zod/source": "./src/v4/locales/*.ts",
        types: "./v4/locales/*.d.ts",
        import: "./v4/locales/*.js",
        require: "./v4/locales/*.js",
      },
      "./v4/locales/*.cjs": {
        "@zod/source": "./src/v4/locales/*.ts",
        types: "./v4/locales/*.d.cts",
        import: "./v4/locales/*.cjs",
        require: "./v4/locales/*.cjs",
      },
      "./v4/locales/*": {
        "@zod/source": "./src/v4/locales/*",
        types: "./v4/locales/*.d.cts",
        import: "./v4/locales/*.js",
        require: "./v4/locales/*.cjs",
      },
    });
  });
});
