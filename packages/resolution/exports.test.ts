import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

type ConditionalExport = Record<string, string>;
type ZodPackage = {
  zshy: { exports: Record<string, string> };
  exports: Record<string, string | ConditionalExport>;
};

const packagePath = new URL("../zod/package.json", import.meta.url);
const zodPackage = JSON.parse(readFileSync(packagePath, "utf8")) as ZodPackage;

const runtimePatterns: Record<string, ConditionalExport> = {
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
  it("maps extension-qualified locale imports to matching artifacts", () => {
    for (const [subpath, conditions] of Object.entries(runtimePatterns)) {
      expect(zodPackage.exports[subpath]).toEqual(conditions);
      expect(zodPackage.zshy.exports[subpath]).toBe("./src/v4/locales/*.ts");

      const sourceTarget = conditions["@zod/source"].replace("*", "en");
      expect(existsSync(new URL(sourceTarget, packagePath))).toBe(true);
    }
  });

  it("retains the fallback locale wildcard for existing consumers", () => {
    expect(zodPackage.zshy.exports["./v4/locales/*"]).toBe("./src/v4/locales/*");
    expect(zodPackage.exports["./v4/locales/*"]).toEqual({
      "@zod/source": "./src/v4/locales/*",
      types: "./v4/locales/*",
      import: "./v4/locales/*",
      require: "./v4/locales/*",
    });
  });
});
