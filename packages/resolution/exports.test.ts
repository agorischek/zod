import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

interface PackageJson {
  exports: Record<string, unknown>;
}

const packageJson = JSON.parse(
  readFileSync(new URL("../zod/package.json", import.meta.url), "utf8")
) as PackageJson;

describe("Zod package exports", () => {
  it("blocks internal locale metadata without narrowing locale imports", () => {
    expect(packageJson.exports["./v4/locales/package.json"]).toBeNull();
    expect(packageJson.exports["./v4/locales/*"]).toEqual({
      "@zod/source": "./src/v4/locales/*",
      types: "./v4/locales/*",
      import: "./v4/locales/*",
      require: "./v4/locales/*",
    });
  });
});
