import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const packageJsonPath = fileURLToPath(new URL("../zod/package.json", import.meta.url));
const packageJson = JSON.parse(readFileSync(packageJsonPath, "utf8"));
const entrypoints = [
  [".", ""],
  ["./mini", "mini/"],
  ["./locales", "locales/"],
  ["./v3", "v3/"],
  ["./v4", "v4/"],
  ["./v4-mini", "v4-mini/"],
  ["./v4/mini", "v4/mini/"],
  ["./v4/core", "v4/core/"],
  ["./v4/locales", "v4/locales/"],
] as const;

describe("zod package exports", () => {
  it.each(entrypoints)("uses matching ESM and CommonJS declarations for %s", (subpath, directory) => {
    expect(packageJson.exports[subpath]).toMatchObject({
      import: {
        types: `./${directory}index.d.ts`,
        default: `./${directory}index.js`,
      },
      require: {
        types: `./${directory}index.d.cts`,
        default: `./${directory}index.cjs`,
      },
    });
  });
});
