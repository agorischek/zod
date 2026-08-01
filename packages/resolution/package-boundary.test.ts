import { existsSync, readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

type ExportConditions = Record<"@zod/source" | "types" | "import" | "require", string>;
type NpmExport = string | ExportConditions;

interface ZodPackageJson {
  exports: Record<string, NpmExport>;
  zshy: {
    exports: Record<string, string>;
  };
}

interface JsrJson {
  exports: Record<string, string>;
}

const zodRoot = fileURLToPath(new URL("../zod/", import.meta.url));
const packageJson = JSON.parse(readFileSync(resolve(zodRoot, "package.json"), "utf8")) as ZodPackageJson;
const jsrJson = JSON.parse(readFileSync(resolve(zodRoot, "jsr.json"), "utf8")) as JsrJson;

function sourceTarget(value: NpmExport): string {
  return typeof value === "string" ? value : value["@zod/source"];
}

describe("Zod package boundary", () => {
  it("keeps fixed npm, zshy, and JSR exports aligned", () => {
    const fixedZshyExports = Object.entries(packageJson.zshy.exports).filter(([specifier]) => !specifier.includes("*"));

    for (const [specifier, target] of fixedZshyExports) {
      expect(sourceTarget(packageJson.exports[specifier]), `${specifier} npm source target`).toBe(target);
      expect(jsrJson.exports[specifier], `${specifier} JSR target`).toBe(target);
      expect(existsSync(resolve(zodRoot, target)), `${specifier} source target exists`).toBe(true);
    }
  });

  it("publishes every locale entry point through JSR and the npm wildcard", () => {
    const localeNames = readdirSync(resolve(zodRoot, "src/v4/locales"))
      .filter((file) => file.endsWith(".ts"))
      .map((file) => file.slice(0, -3))
      .sort();
    const jsrLocaleNames = Object.keys(jsrJson.exports)
      .filter((specifier) => specifier.startsWith("./v4/locales/"))
      .map((specifier) => specifier.slice("./v4/locales/".length))
      .sort();

    expect(jsrLocaleNames).toEqual(localeNames);
    expect(packageJson.zshy.exports["./v4/locales/*"]).toBe("./src/v4/locales/*");
    expect(packageJson.exports["./v4/locales/*"]).toEqual({
      "@zod/source": "./src/v4/locales/*",
      types: "./v4/locales/*",
      import: "./v4/locales/*",
      require: "./v4/locales/*",
    });
  });
});
