import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const zodPackagePath = fileURLToPath(new URL("../zod/", import.meta.url));

type JsonObject = Record<string, unknown>;

function isJsonObject(value: unknown): value is JsonObject {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function getObject(value: unknown, name: string): JsonObject {
  if (!isJsonObject(value)) {
    throw new TypeError(`${name} must be an object`);
  }
  return value;
}

function readJsonObject(filename: string): JsonObject {
  const value: unknown = JSON.parse(readFileSync(path.join(zodPackagePath, filename), "utf8"));
  return getObject(value, filename);
}

describe("Zod package exports", () => {
  const packageJson = readJsonObject("package.json");
  const jsrJson = readJsonObject("jsr.json");
  const npmExports = getObject(packageJson.exports, "package.json exports");
  const zshyExports = getObject(getObject(packageJson.zshy, "package.json zshy").exports, "package.json zshy exports");
  const jsrExports = getObject(jsrJson.exports, "jsr.json exports");

  it("keeps npm source exports aligned with zshy exports", () => {
    expect(Object.keys(zshyExports)).toEqual(Object.keys(npmExports));

    for (const [subpath, npmExport] of Object.entries(npmExports)) {
      const sourceTarget = typeof npmExport === "string" ? npmExport : getObject(npmExport, subpath)["@zod/source"];
      expect(zshyExports[subpath], `${subpath} source target`).toBe(sourceTarget);
    }
  });

  it("keeps JSR exports aligned with source exports", () => {
    for (const [subpath, sourceTarget] of Object.entries(zshyExports)) {
      if (!subpath.includes("*")) {
        expect(jsrExports[subpath], `${subpath} JSR target`).toBe(sourceTarget);
      }
    }

    const localeDirectory = path.join(zodPackagePath, "src", "v4", "locales");
    const localeSubpaths = readdirSync(localeDirectory)
      .filter((filename: string) => filename.endsWith(".ts"))
      .map((filename: string) => `./v4/locales/${filename.slice(0, -3)}`)
      .sort();
    const jsrLocaleSubpaths = Object.keys(jsrExports)
      .filter((subpath) => subpath.startsWith("./v4/locales/"))
      .sort();

    expect(jsrLocaleSubpaths).toEqual(localeSubpaths);
    for (const subpath of localeSubpaths) {
      expect(jsrExports[subpath], `${subpath} JSR target`).toBe(`./src/${subpath.slice(2)}.ts`);
    }
  });
});
