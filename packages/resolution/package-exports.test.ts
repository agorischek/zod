import zodPackage from "../zod/package.json" with { type: "json" };
import { describe, expect, it } from "vitest";

describe("Zod package exports", () => {
  it("uses matching declarations for the root ESM and CommonJS entry points", () => {
    expect(zodPackage.exports["."]).toEqual({
      "@zod/source": "./src/index.ts",
      import: {
        types: "./index.d.ts",
        default: "./index.js",
      },
      require: {
        types: "./index.d.cts",
        default: "./index.cjs",
      },
    });
  });
});
