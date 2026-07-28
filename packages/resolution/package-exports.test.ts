import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const packageJson: { exports: Record<string, unknown> } = JSON.parse(
  readFileSync(new URL("../zod/package.json", import.meta.url), "utf8")
);

describe("Zod package exports", () => {
  it("uses module-specific declarations for every explicit code entry point", () => {
    const codeExports = Object.entries(packageJson.exports).filter(
      ([subpath]) => subpath !== "./package.json" && !subpath.includes("*")
    );

    expect(codeExports).toHaveLength(9);

    for (const [subpath, conditions] of codeExports) {
      expect(conditions, subpath).not.toHaveProperty("types");
      expect(conditions, subpath).toMatchObject({
        import: {
          types: expect.stringMatching(/\.d\.ts$/),
          default: expect.stringMatching(/\.js$/),
        },
        require: {
          types: expect.stringMatching(/\.d\.cts$/),
          default: expect.stringMatching(/\.cjs$/),
        },
      });
    }
  });
});
