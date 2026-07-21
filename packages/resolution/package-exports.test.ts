import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

type ConditionalExport = {
  "@zod/source": string;
  types: string;
  import: string;
  require: string;
};

type ZodPackageJson = {
  zshy: { exports: Record<string, string> };
  exports: Record<string, string | ConditionalExport>;
};

type JsrJson = {
  exports: Record<string, string>;
};

const packageDirectory = join(dirname(fileURLToPath(import.meta.url)), "../zod");

function readJson<T>(filename: string): T {
  return JSON.parse(readFileSync(join(packageDirectory, filename), "utf8")) as T;
}

const packageJson = readJson<ZodPackageJson>("package.json");
const jsrJson = readJson<JsrJson>("jsr.json");
const sourceExports = packageJson.zshy.exports;

describe("zod package exports", () => {
  it("keeps npm runtime exports aligned with source exports", () => {
    expect(Object.keys(packageJson.exports)).toEqual(Object.keys(sourceExports));

    for (const [subpath, sourceTarget] of Object.entries(sourceExports)) {
      const publishedExport = packageJson.exports[subpath];

      if (typeof publishedExport === "string") {
        expect(publishedExport, subpath).toBe(sourceTarget);
        continue;
      }

      expect(Object.keys(publishedExport), subpath).toEqual(["@zod/source", "types", "import", "require"]);
      expect(publishedExport["@zod/source"], subpath).toBe(sourceTarget);
    }
  });

  it("keeps JSR exports aligned with source exports", () => {
    const wildcardExports = Object.entries(sourceExports).filter(([subpath]) => subpath.includes("*"));

    for (const [subpath, sourceTarget] of Object.entries(sourceExports)) {
      if (!subpath.includes("*")) {
        expect(jsrJson.exports[subpath], subpath).toBe(sourceTarget);
      }
    }

    for (const [subpath, sourceTarget] of Object.entries(jsrJson.exports)) {
      if (sourceExports[subpath]) {
        continue;
      }

      const matchingWildcard = wildcardExports.find(([pattern]) => {
        const [prefix, suffix] = pattern.split("*");
        return subpath.startsWith(prefix) && subpath.endsWith(suffix);
      });
      expect(matchingWildcard, subpath).toBeDefined();

      const [pattern, targetPattern] = matchingWildcard!;
      const [prefix, suffix] = pattern.split("*");
      const wildcardValue = subpath.slice(prefix.length, subpath.length - suffix.length);
      expect(sourceTarget, subpath).toBe(targetPattern.replace("*", wildcardValue));
    }
  });
});
