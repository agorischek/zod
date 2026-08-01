import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

describe("package exports", () => {
  it("uses matching module formats for the root runtime and declarations", () => {
    const packageJson: unknown = JSON.parse(readFileSync(resolve(import.meta.dirname, "../package.json"), "utf8"));

    expect(packageJson).toMatchObject({
      main: "./index.cjs",
      module: "./index.js",
      types: "./index.d.cts",
      exports: {
        ".": {
          "@zod/source": "./src/index.ts",
          import: {
            types: "./index.d.ts",
            default: "./index.js",
          },
          require: {
            types: "./index.d.cts",
            default: "./index.cjs",
          },
        },
      },
    });
  });
});
