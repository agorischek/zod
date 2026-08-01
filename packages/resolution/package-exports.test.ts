import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

type ConditionalTarget = {
  types: string;
  default: string;
};

type PackageExport = {
  "@zod/source": string;
  import: ConditionalTarget;
  require: ConditionalTarget;
};

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const packageJson = JSON.parse(readFileSync(path.join(__dirname, "../zod/package.json"), "utf8")) as {
  exports: Record<string, string | PackageExport>;
};

const explicitEntryPoints = [".", "./mini", "./locales", "./v3", "./v4", "./v4-mini", "./v4/mini", "./v4/core", "./v4/locales"];

describe("Zod package exports", () => {
  it.each(explicitEntryPoints)("routes %s declarations by module kind", (entryPoint) => {
    const entry = packageJson.exports[entryPoint];

    expect(typeof entry).toBe("object");
    if (typeof entry !== "object") {
      throw new TypeError(`Expected ${entryPoint} to use conditional exports`);
    }

    expect(entry.import.types).toMatch(/\.d\.ts$/);
    expect(entry.import.default).toMatch(/\.js$/);
    expect(entry.require.types).toMatch(/\.d\.cts$/);
    expect(entry.require.default).toMatch(/\.cjs$/);
    expect(entry.import.types.replace(/\.d\.ts$/, "")).toBe(entry.import.default.replace(/\.js$/, ""));
    expect(entry.require.types.replace(/\.d\.cts$/, "")).toBe(entry.require.default.replace(/\.cjs$/, ""));
  });
});
