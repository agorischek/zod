import { existsSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const packageRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../zod");

function readJsonRecord(file: string): Record<string, unknown> {
  const value: unknown = JSON.parse(readFileSync(path.join(packageRoot, file), "utf8"));
  return asRecord(value, file);
}

function asRecord(value: unknown, label: string): Record<string, unknown> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    throw new TypeError(`${label} must be an object`);
  }
  return value as Record<string, unknown>;
}

function asStringRecord(value: unknown, label: string): Record<string, string> {
  const record = asRecord(value, label);
  for (const [key, entry] of Object.entries(record)) {
    if (typeof entry !== "string") {
      throw new TypeError(`${label}.${key} must be a string`);
    }
  }
  return record as Record<string, string>;
}

describe("Zod package exports", () => {
  it("keeps npm, zshy, and JSR source exports aligned", () => {
    const packageJson = readJsonRecord("package.json");
    const jsrJson = readJsonRecord("jsr.json");
    const zshy = asRecord(packageJson.zshy, "package.json.zshy");
    const sourceExports = asStringRecord(zshy.exports, "package.json.zshy.exports");
    const npmExports = asRecord(packageJson.exports, "package.json.exports");
    const jsrExports = asStringRecord(jsrJson.exports, "jsr.json.exports");

    expect(Object.keys(npmExports)).toEqual(Object.keys(sourceExports));
    for (const [subpath, sourceTarget] of Object.entries(sourceExports)) {
      const npmTarget = npmExports[subpath];
      if (typeof npmTarget === "string") {
        expect(npmTarget, `${subpath} npm target`).toBe(sourceTarget);
      } else {
        expect(asRecord(npmTarget, `package.json.exports.${subpath}`)["@zod/source"]).toBe(sourceTarget);
      }

      if (!subpath.includes("*")) {
        expect(jsrExports[subpath], `${subpath} JSR target`).toBe(sourceTarget);
        expect(existsSync(path.resolve(packageRoot, sourceTarget)), `${sourceTarget} must exist`).toBe(true);
      }
    }

    const localeExports = Object.fromEntries(
      readdirSync(path.join(packageRoot, "src/v4/locales"))
        .filter((file) => file.endsWith(".ts"))
        .sort()
        .map((file) => [`./v4/locales/${file.slice(0, -3)}`, `./src/v4/locales/${file}`])
    );
    const expectedJsrExports = {
      ...Object.fromEntries(Object.entries(sourceExports).filter(([subpath]) => !subpath.includes("*"))),
      ...localeExports,
    };

    expect(jsrExports).toEqual(expectedJsrExports);
  });
});
