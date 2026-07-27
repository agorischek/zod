import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

type ConditionalExport = {
  "@zod/source": string;
};

type PackageJson = {
  exports: Record<string, string | ConditionalExport>;
  zshy: {
    exports: Record<string, string>;
  };
};

type JsrJson = {
  exports: Record<string, string>;
};

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const zodPackagePath = path.join(__dirname, "..", "zod");
const packageJson: PackageJson = JSON.parse(readFileSync(path.join(zodPackagePath, "package.json"), "utf8"));
const jsrJson: JsrJson = JSON.parse(readFileSync(path.join(zodPackagePath, "jsr.json"), "utf8"));

function resolveWildcard(exports: Record<string, string>, subpath: string): string | undefined {
  for (const [pattern, target] of Object.entries(exports)) {
    const wildcardIndex = pattern.indexOf("*");
    if (wildcardIndex === -1) continue;

    const prefix = pattern.slice(0, wildcardIndex);
    const suffix = pattern.slice(wildcardIndex + 1);
    if (subpath.startsWith(prefix) && subpath.endsWith(suffix)) {
      const match = subpath.slice(prefix.length, subpath.length - suffix.length);
      return target.replace("*", match);
    }
  }

  return undefined;
}

describe("Zod package exports", () => {
  it("keeps npm and zshy public subpaths in sync", () => {
    expect(Object.keys(packageJson.exports).sort()).toEqual(Object.keys(packageJson.zshy.exports).sort());
  });

  it("maps every npm export to the zshy source entry", () => {
    for (const [subpath, npmExport] of Object.entries(packageJson.exports)) {
      const sourceTarget = typeof npmExport === "string" ? npmExport : npmExport["@zod/source"];
      expect(sourceTarget, subpath).toBe(packageJson.zshy.exports[subpath]);
    }
  });

  it("keeps JSR exports aligned with source exports and wildcard expansions", () => {
    for (const [subpath, sourceTarget] of Object.entries(packageJson.zshy.exports)) {
      if (!subpath.includes("*")) {
        expect(jsrJson.exports[subpath], subpath).toBe(sourceTarget);
      }
    }

    for (const [subpath, jsrTarget] of Object.entries(jsrJson.exports)) {
      const sourceTarget = packageJson.zshy.exports[subpath] ?? resolveWildcard(packageJson.zshy.exports, subpath);
      expect(sourceTarget, subpath).toBe(jsrTarget);
    }
  });
});
