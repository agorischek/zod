import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

function assertRecord(value: unknown, name: string): asserts value is Record<string, unknown> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    throw new TypeError(`${name} must be an object`);
  }
}

const packageJsonPath = fileURLToPath(new URL("../zod/package.json", import.meta.url));

describe("zod package exports", () => {
  it("keeps public exports aligned with zshy source exports", () => {
    const packageJson: unknown = JSON.parse(readFileSync(packageJsonPath, "utf8"));
    assertRecord(packageJson, "package.json");
    assertRecord(packageJson.zshy, "zshy");
    assertRecord(packageJson.zshy.exports, "zshy.exports");
    assertRecord(packageJson.exports, "exports");

    const sourceExports = packageJson.zshy.exports;
    const publicExports = packageJson.exports;
    expect(Object.keys(publicExports)).toEqual(Object.keys(sourceExports));

    for (const [specifier, sourceTarget] of Object.entries(sourceExports)) {
      if (typeof sourceTarget !== "string") {
        throw new TypeError(`zshy.exports[${specifier}] must be a string`);
      }

      const publicTarget = publicExports[specifier];
      if (specifier === "./package.json") {
        expect(publicTarget).toBe(sourceTarget);
        continue;
      }

      assertRecord(publicTarget, `exports[${specifier}]`);
      expect(publicTarget["@zod/source"]).toBe(sourceTarget);
    }
  });
});
