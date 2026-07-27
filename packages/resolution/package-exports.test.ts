import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const packageJsonPath = path.join(__dirname, "..", "zod", "package.json");

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

describe("zod package exports", () => {
  it("uses declaration files that match each module format", () => {
    const packageJson: unknown = JSON.parse(readFileSync(packageJsonPath, "utf8"));
    if (!isRecord(packageJson) || !isRecord(packageJson.exports)) {
      throw new Error("zod package.json must define an exports object");
    }

    for (const [subpath, target] of Object.entries(packageJson.exports)) {
      if (subpath === "./package.json" || subpath.includes("*")) {
        continue;
      }
      if (!isRecord(target) || !isRecord(target.import) || !isRecord(target.require)) {
        throw new Error(`${subpath} must define import and require export conditions`);
      }

      expect(target["@zod/source"]).toMatch(/^\.\/src\//);
      expect(target.import.types).toMatch(/\.d\.ts$/);
      expect(target.import.default).toMatch(/\.js$/);
      expect(target.require.types).toMatch(/\.d\.cts$/);
      expect(target.require.default).toMatch(/\.cjs$/);
      expect(target.default).toBe(target.import.default);
    }
  });
});
