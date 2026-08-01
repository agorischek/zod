import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { checkPackageExports, validatePackageExports } from "../../scripts/check-package-exports.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const zodPackagePath = path.join(__dirname, "..", "zod");

const packageJson = {
  zshy: { exports: { ".": "./src/index.ts", "./v4/locales/*": "./src/v4/locales/*" } },
  exports: {
    ".": { "@zod/source": "./src/index.ts", import: "./index.js" },
    "./v4/locales/*": { "@zod/source": "./src/v4/locales/*", import: "./v4/locales/*" },
  },
};
const jsrJson = {
  exports: { ".": "./src/index.ts", "./v4/locales/en": "./src/v4/locales/en.ts" },
};

describe("Zod package exports", () => {
  it("keeps npm, zshy, JSR, and locale entry points synchronized", () => {
    expect(() => checkPackageExports(zodPackagePath)).not.toThrow();
  });

  it("rejects a conditional export with the wrong source target", () => {
    const mismatchedPackageJson = structuredClone(packageJson);
    mismatchedPackageJson.exports["."].import = "./other.js";
    mismatchedPackageJson.exports["."]["@zod/source"] = "./src/other.ts";

    expect(() => validatePackageExports(mismatchedPackageJson, jsrJson, ["en.ts"])).toThrow(
      "npm export . does not match its zshy source target"
    );
  });

  it("rejects a locale source missing from JSR exports", () => {
    expect(() => validatePackageExports(packageJson, jsrJson, ["en.ts", "fr.ts"])).toThrow(
      "JSR locale exports and locale source files differ"
    );
  });
});
