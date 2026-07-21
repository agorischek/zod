import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const packageJson: {
  exports: Record<string, unknown>;
} = JSON.parse(readFileSync(new URL("./package.json", import.meta.url), "utf8"));
const jsrJson: {
  exports: Record<string, string>;
} = JSON.parse(readFileSync(new URL("./jsr.json", import.meta.url), "utf8"));

describe("package locale exports", () => {
  it("only exposes JavaScript locale modules from npm", () => {
    const localeExports = Object.fromEntries(
      Object.entries(packageJson.exports).filter(([subpath]) => subpath.startsWith("./v4/locales/"))
    );

    expect(localeExports).toEqual({
      "./v4/locales/*.js": {
        "@zod/source": "./src/v4/locales/*.ts",
        types: "./v4/locales/*.d.ts",
        import: "./v4/locales/*.js",
        require: "./v4/locales/*.js",
      },
      "./v4/locales/*.cjs": {
        "@zod/source": "./src/v4/locales/*.ts",
        types: "./v4/locales/*.d.cts",
        import: "./v4/locales/*.cjs",
        require: "./v4/locales/*.cjs",
      },
    });
  });

  it("publishes every locale source through JSR", () => {
    const localeDirectory = new URL("./src/v4/locales/", import.meta.url);
    const expectedExports = Object.fromEntries(
      readdirSync(localeDirectory, { withFileTypes: true })
        .filter((entry) => entry.isFile() && entry.name.endsWith(".ts"))
        .map((entry) => {
          const locale = entry.name.slice(0, -3);
          return [`./v4/locales/${locale}`, `./src/v4/locales/${entry.name}`];
        })
    );
    const localeExports = Object.fromEntries(
      Object.entries(jsrJson.exports).filter(([subpath]) => subpath.startsWith("./v4/locales/"))
    );

    expect(localeExports).toEqual(expectedExports);
  });
});
