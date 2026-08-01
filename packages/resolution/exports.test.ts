import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

type ConditionalExport = Record<string, string>;

type PackageManifest = {
  exports: Record<string, string | ConditionalExport>;
  zshy: {
    exports: Record<string, string>;
  };
};

type JsrManifest = {
  exports: Record<string, string>;
};

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const zodPackagePath = path.resolve(__dirname, "../zod");

function readJson<T>(relativePath: string): T {
  return JSON.parse(readFileSync(path.join(zodPackagePath, relativePath), "utf8")) as T;
}

const packageManifest = readJson<PackageManifest>("package.json");
const jsrManifest = readJson<JsrManifest>("jsr.json");

describe("Zod package exports", () => {
  it("keeps zshy exports aligned with npm source conditions", () => {
    const npmSourceExports = Object.fromEntries(
      Object.entries(packageManifest.exports).map(([subpath, target]) => [
        subpath,
        typeof target === "string" ? target : target["@zod/source"],
      ])
    );

    expect(packageManifest.zshy.exports).toEqual(npmSourceExports);
  });

  it("publishes every stable npm subpath through JSR", () => {
    const stableSourceExports = Object.entries(packageManifest.zshy.exports).filter(([subpath]) => !subpath.includes("*"));

    for (const [subpath, target] of stableSourceExports) {
      expect(jsrManifest.exports[subpath], subpath).toBe(target);
    }
  });

  it("keeps JSR locale exports complete and resolvable", () => {
    const localesPath = path.join(zodPackagePath, "src/v4/locales");
    const expectedLocaleExports = Object.fromEntries(
      readdirSync(localesPath)
        .filter((fileName) => fileName.endsWith(".ts"))
        .map((fileName) => {
          const locale = fileName.slice(0, -3);
          return [`./v4/locales/${locale}`, `./src/v4/locales/${fileName}`];
        })
    );
    const actualLocaleExports = Object.fromEntries(
      Object.entries(jsrManifest.exports).filter(([subpath]) => subpath.startsWith("./v4/locales/"))
    );

    expect(actualLocaleExports).toEqual(expectedLocaleExports);
    for (const target of Object.values(jsrManifest.exports)) {
      expect(existsSync(path.resolve(zodPackagePath, target)), target).toBe(true);
    }
  });
});
