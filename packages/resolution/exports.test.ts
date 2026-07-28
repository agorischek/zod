import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

type JsonRecord = Record<string, unknown>;

function asRecord(value: unknown, label: string): JsonRecord {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    throw new TypeError(`${label} must be an object`);
  }
  return value as JsonRecord;
}

const packageJsonPath = fileURLToPath(new URL("../zod/package.json", import.meta.url));
const packageJson: unknown = JSON.parse(readFileSync(packageJsonPath, "utf8"));

describe("zod package exports", () => {
  it("keeps build entry points aligned with published export conditions", () => {
    const manifest = asRecord(packageJson, "package.json");
    const zshy = asRecord(manifest.zshy, "zshy");
    const buildExports = asRecord(zshy.exports, "zshy.exports");
    const publishedExports = asRecord(manifest.exports, "exports");

    expect(Object.keys(publishedExports)).toEqual(Object.keys(buildExports));

    for (const [subpath, sourceTarget] of Object.entries(buildExports)) {
      expect(typeof sourceTarget).toBe("string");
      if (typeof sourceTarget !== "string") {
        throw new TypeError(`zshy.exports[${subpath}] must be a string`);
      }

      const publishedTarget = publishedExports[subpath];
      if (subpath === "./package.json") {
        expect(publishedTarget).toBe(sourceTarget);
        continue;
      }

      const conditions = asRecord(publishedTarget, `exports[${subpath}]`);
      expect(Object.keys(conditions)).toEqual(["@zod/source", "types", "import", "require"]);
      expect(conditions["@zod/source"]).toBe(sourceTarget);

      const buildTarget = sourceTarget.replace(/^\.\/src/, ".");
      const outputBase = buildTarget.endsWith(".ts") ? buildTarget.slice(0, -3) : buildTarget;
      const hasTypeScriptExtension = buildTarget.endsWith(".ts");

      expect(conditions.types).toBe(hasTypeScriptExtension ? `${outputBase}.d.cts` : outputBase);
      expect(conditions.import).toBe(hasTypeScriptExtension ? `${outputBase}.js` : outputBase);
      expect(conditions.require).toBe(hasTypeScriptExtension ? `${outputBase}.cjs` : outputBase);
    }
  });
});
