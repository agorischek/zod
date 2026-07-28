import { existsSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const packageRoot = fileURLToPath(new URL("../zod/", import.meta.url));

function readJson(fileName: string): Record<string, unknown> {
  const value: unknown = JSON.parse(readFileSync(path.join(packageRoot, fileName), "utf8"));
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    throw new TypeError(`${fileName} must contain a JSON object`);
  }
  return value as Record<string, unknown>;
}

function stringRecord(value: unknown, label: string): Record<string, string> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    throw new TypeError(`${label} must be an object`);
  }

  const entries = Object.entries(value);
  if (entries.some(([, target]) => typeof target !== "string")) {
    throw new TypeError(`${label} must only contain string targets`);
  }
  return Object.fromEntries(entries) as Record<string, string>;
}

const packageJson = readJson("package.json");
const jsrJson = readJson("jsr.json");
const zshy = packageJson.zshy;
if (typeof zshy !== "object" || zshy === null || Array.isArray(zshy)) {
  throw new TypeError("package.json zshy must be an object");
}

const sourceExports = stringRecord((zshy as Record<string, unknown>).exports, "package.json zshy.exports");
const jsrExports = stringRecord(jsrJson.exports, "jsr.json exports");

describe("Zod package exports", () => {
  it("keeps shared JSR and npm source entry points aligned", () => {
    for (const [subpath, target] of Object.entries(sourceExports)) {
      if (!subpath.includes("*")) {
        expect(jsrExports[subpath], subpath).toBe(target);
      }
    }
  });

  it("exports every locale source file through JSR", () => {
    const localeDirectory = path.join(packageRoot, "src/v4/locales");
    const expectedLocaleExports = readdirSync(localeDirectory)
      .filter((fileName) => fileName.endsWith(".ts"))
      .map((fileName) => `./v4/locales/${fileName.slice(0, -3)}`)
      .sort();
    const actualLocaleExports = Object.keys(jsrExports)
      .filter((subpath) => subpath.startsWith("./v4/locales/"))
      .sort();

    expect(actualLocaleExports).toEqual(expectedLocaleExports);
  });

  it("points every JSR export at a published source file", () => {
    for (const [subpath, target] of Object.entries(jsrExports)) {
      expect(existsSync(path.join(packageRoot, target)), `${subpath} -> ${target}`).toBe(true);
    }
  });
});
