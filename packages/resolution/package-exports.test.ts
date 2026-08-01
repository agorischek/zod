import { readFileSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";

type SourceExports = Record<string, string>;
type RuntimeExport =
  | string
  | {
      "@zod/source": string;
      types: string;
      import: string;
      require: string;
    };

interface NpmPackageMetadata {
  exports: Record<string, RuntimeExport>;
  zshy: {
    exports: SourceExports;
  };
}

interface JsrPackageMetadata {
  exports: SourceExports;
}

const packageDirectory = new URL("../zod/", import.meta.url);
const npmPackage = JSON.parse(readFileSync(new URL("package.json", packageDirectory), "utf8")) as NpmPackageMetadata;
const jsrPackage = JSON.parse(readFileSync(new URL("jsr.json", packageDirectory), "utf8")) as JsrPackageMetadata;

function resolveSourceExport(exports: SourceExports, subpath: string): string | undefined {
  const exactMatch = exports[subpath];
  if (exactMatch) return exactMatch;

  for (const [pattern, target] of Object.entries(exports)) {
    const wildcardIndex = pattern.indexOf("*");
    if (wildcardIndex === -1) continue;

    const prefix = pattern.slice(0, wildcardIndex);
    const suffix = pattern.slice(wildcardIndex + 1);
    if (!subpath.startsWith(prefix) || !subpath.endsWith(suffix)) continue;

    const wildcard = subpath.slice(prefix.length, subpath.length - suffix.length);
    return target.replace("*", wildcard);
  }

  return undefined;
}

describe("zod package exports", () => {
  it("keeps npm and zshy public subpaths aligned", () => {
    expect(Object.keys(npmPackage.exports)).toEqual(Object.keys(npmPackage.zshy.exports));

    for (const [subpath, sourceTarget] of Object.entries(npmPackage.zshy.exports)) {
      const runtimeExport = npmPackage.exports[subpath];
      const runtimeSourceTarget = typeof runtimeExport === "string" ? runtimeExport : runtimeExport["@zod/source"];
      expect(runtimeSourceTarget, subpath).toBe(sourceTarget);
    }
  });

  it("keeps JSR exports complete and compatible with the npm source boundary", () => {
    for (const [subpath, sourceTarget] of Object.entries(jsrPackage.exports)) {
      expect(resolveSourceExport(npmPackage.zshy.exports, subpath), subpath).toBe(sourceTarget);
    }

    const localeExports = readdirSync(new URL("src/v4/locales/", packageDirectory))
      .filter((fileName) => fileName.endsWith(".ts"))
      .map((fileName) => `./v4/locales/${fileName.slice(0, -3)}`)
      .sort();
    const jsrLocaleExports = Object.keys(jsrPackage.exports)
      .filter((subpath) => subpath.startsWith("./v4/locales/"))
      .sort();

    expect(jsrLocaleExports).toEqual(localeExports);
  });
});
