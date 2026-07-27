import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const packageJsonPath = fileURLToPath(new URL("../zod/package.json", import.meta.url));
const packageJson: { exports: Record<string, unknown> } = JSON.parse(readFileSync(packageJsonPath, "utf8"));

const explicitCodeExports = [
  [".", "./src/index.ts", "./index"],
  ["./mini", "./src/mini/index.ts", "./mini/index"],
  ["./locales", "./src/locales/index.ts", "./locales/index"],
  ["./v3", "./src/v3/index.ts", "./v3/index"],
  ["./v4", "./src/v4/index.ts", "./v4/index"],
  ["./v4-mini", "./src/v4-mini/index.ts", "./v4-mini/index"],
  ["./v4/mini", "./src/v4/mini/index.ts", "./v4/mini/index"],
  ["./v4/core", "./src/v4/core/index.ts", "./v4/core/index"],
  ["./v4/locales", "./src/v4/locales/index.ts", "./v4/locales/index"],
] as const;

describe("Zod package exports", () => {
  it.each(explicitCodeExports)("uses matching ESM and CommonJS declarations for %s", (subpath, source, target) => {
    expect(packageJson.exports[subpath]).toEqual({
      "@zod/source": source,
      import: {
        types: `${target}.d.ts`,
        default: `${target}.js`,
      },
      require: {
        types: `${target}.d.cts`,
        default: `${target}.cjs`,
      },
    });
  });
});
