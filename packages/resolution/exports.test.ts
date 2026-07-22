import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

type ExportConditions = {
  "@zod/source": string;
  types: string;
  import: string;
  require: string;
};

type PackageManifest = {
  exports: Record<string, string | ExportConditions>;
  zshy: {
    exports: Record<string, string>;
  };
};

type JsrManifest = {
  exports: Record<string, string>;
};

function readJson<T>(relativePath: string): T {
  const path = fileURLToPath(new URL(relativePath, import.meta.url));
  return JSON.parse(readFileSync(path, "utf8")) as T;
}

const packageJson = readJson<PackageManifest>("../zod/package.json");
const jsrJson = readJson<JsrManifest>("../zod/jsr.json");

function sourceTarget(value: string | ExportConditions): string {
  return typeof value === "string" ? value : value["@zod/source"];
}

function isExpandedJsrLocale(key: string): boolean {
  return /^\.\/v4\/locales\/[^*]+$/.test(key);
}

describe("zod package exports", () => {
  it("keeps npm, zshy, and JSR entry points aligned", () => {
    expect(Object.keys(packageJson.zshy.exports)).toEqual(Object.keys(packageJson.exports));

    for (const [key, value] of Object.entries(packageJson.exports)) {
      expect(packageJson.zshy.exports[key]).toBe(sourceTarget(value));
    }

    const npmEntryPoints = Object.keys(packageJson.exports).filter((key) => !key.includes("*"));
    const jsrEntryPoints = Object.keys(jsrJson.exports).filter((key) => !isExpandedJsrLocale(key));
    expect(jsrEntryPoints).toEqual(npmEntryPoints);

    for (const key of npmEntryPoints) {
      expect(jsrJson.exports[key]).toBe(packageJson.zshy.exports[key]);
    }
  });

  it("maps documented JavaScript locale imports across package conditions", () => {
    expect(packageJson.exports["./v4/locales/*.js"]).toEqual({
      "@zod/source": "./src/v4/locales/*.ts",
      types: "./v4/locales/*.d.ts",
      import: "./v4/locales/*.js",
      require: "./v4/locales/*.cjs",
    });
    expect(packageJson.exports["./v4/locales/*"]).toBeDefined();
  });
});
