import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

type ConditionalExport = {
  "@zod/source": string;
  types: string;
  import: string;
  require: string;
};

type ZodPackageJson = {
  exports: Record<string, string | ConditionalExport>;
  zshy: {
    exports: Record<string, string>;
  };
};

type JsrJson = {
  exports: Record<string, string>;
};

const zodRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../zod");
const packageJson: ZodPackageJson = JSON.parse(readFileSync(path.join(zodRoot, "package.json"), "utf8"));
const jsrJson: JsrJson = JSON.parse(readFileSync(path.join(zodRoot, "jsr.json"), "utf8"));

describe("Zod package boundary", () => {
  it("keeps the v4 locales index explicit and aligned across package formats", () => {
    const exportName = "./v4/locales/index";
    const sourceTarget = "./src/v4/locales/index.ts";
    const npmExport = packageJson.exports[exportName];

    expect(packageJson.zshy.exports[exportName]).toBe(sourceTarget);
    expect(jsrJson.exports[exportName]).toBe(sourceTarget);
    expect(npmExport).toEqual({
      "@zod/source": sourceTarget,
      types: "./v4/locales/index.d.cts",
      import: "./v4/locales/index.js",
      require: "./v4/locales/index.cjs",
    });
    expect(existsSync(path.join(zodRoot, sourceTarget))).toBe(true);

    // Keep extension-based locale imports working alongside the stable index entry.
    expect(packageJson.exports["./v4/locales/*"]).toBeDefined();
    expect(packageJson.zshy.exports["./v4/locales/*"]).toBe("./src/v4/locales/*");
  });
});
