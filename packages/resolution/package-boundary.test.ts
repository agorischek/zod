import { existsSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const zodRoot = fileURLToPath(new URL("../zod/", import.meta.url));

type JsonObject = Record<string, unknown>;

function asObject(value: unknown, name: string): JsonObject {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    throw new TypeError(`${name} must be an object`);
  }
  return value as JsonObject;
}

function asString(value: unknown, name: string): string {
  if (typeof value !== "string") {
    throw new TypeError(`${name} must be a string`);
  }
  return value;
}

function readManifest(file: string): JsonObject {
  return asObject(JSON.parse(readFileSync(path.join(zodRoot, file), "utf8")), file);
}

function resolvePatternExport(exports: JsonObject, subpath: string): string | undefined {
  for (const [pattern, targetValue] of Object.entries(exports)) {
    if (!pattern.endsWith("/*") || !subpath.startsWith(pattern.slice(0, -1))) {
      continue;
    }

    const target = asString(targetValue, `zshy.exports[${pattern}]`);
    const match = subpath.slice(pattern.length - 1);
    const resolved = target.replace("*", match);
    return path.extname(resolved) ? resolved : `${resolved}.ts`;
  }
}

const packageManifest = readManifest("package.json");
const jsrManifest = readManifest("jsr.json");
const npmExports = asObject(packageManifest.exports, "package.json exports");
const zshy = asObject(packageManifest.zshy, "package.json zshy");
const sourceExports = asObject(zshy.exports, "package.json zshy.exports");
const jsrExports = asObject(jsrManifest.exports, "jsr.json exports");

describe("Zod package boundary", () => {
  it("keeps npm and source export subpaths aligned", () => {
    expect(Object.keys(sourceExports)).toEqual(Object.keys(npmExports));

    for (const [subpath, sourceTargetValue] of Object.entries(sourceExports)) {
      const sourceTarget = asString(sourceTargetValue, `zshy.exports[${subpath}]`);
      if (!sourceTarget.includes("*")) {
        expect(existsSync(path.join(zodRoot, sourceTarget))).toBe(true);
      }

      const npmTarget = npmExports[subpath];
      if (typeof npmTarget === "string") {
        expect(npmTarget).toBe(sourceTarget);
      } else {
        const conditions = asObject(npmTarget, `exports[${subpath}]`);
        expect(conditions["@zod/source"]).toBe(sourceTarget);
      }
    }
  });

  it("keeps every JSR entry point inside the npm source boundary", () => {
    const exactSourceSubpaths = Object.keys(sourceExports).filter((subpath) => !subpath.includes("*"));
    expect(Object.keys(jsrExports)).toEqual(expect.arrayContaining(exactSourceSubpaths));

    for (const [subpath, jsrTargetValue] of Object.entries(jsrExports)) {
      const jsrTarget = asString(jsrTargetValue, `jsr.json exports[${subpath}]`);
      const sourceTargetValue = sourceExports[subpath];
      const sourceTarget =
        sourceTargetValue === undefined
          ? resolvePatternExport(sourceExports, subpath)
          : asString(sourceTargetValue, `zshy.exports[${subpath}]`);

      expect(sourceTarget, subpath).toBe(jsrTarget);
      expect(existsSync(path.join(zodRoot, jsrTarget)), jsrTarget).toBe(true);
    }
  });

  it("publishes every v4 locale through JSR", () => {
    const localeSubpaths = readdirSync(path.join(zodRoot, "src/v4/locales"))
      .filter((file) => file.endsWith(".ts"))
      .map((file) => `./v4/locales/${file.slice(0, -3)}`)
      .sort();
    const jsrLocaleSubpaths = Object.keys(jsrExports)
      .filter((subpath) => subpath.startsWith("./v4/locales/"))
      .sort();

    expect(jsrLocaleSubpaths).toEqual(localeSubpaths);
  });
});
