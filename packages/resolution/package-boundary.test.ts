import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

type JsrManifest = {
  exports: Record<string, string>;
};

type NpmManifest = {
  exports: Record<string, string | Record<string, string>>;
  zshy: {
    exports: Record<string, string>;
  };
};

const zodRoot = fileURLToPath(new URL("../zod/", import.meta.url));
const localesRoot = path.join(zodRoot, "src/v4/locales");
const jsrManifest = JSON.parse(readFileSync(path.join(zodRoot, "jsr.json"), "utf8")) as JsrManifest;
const npmManifest = JSON.parse(readFileSync(path.join(zodRoot, "package.json"), "utf8")) as NpmManifest;

describe("Zod locale package boundary", () => {
  it("publishes every locale source as an explicit JSR subpath", () => {
    const expectedLocaleExports = Object.fromEntries(
      readdirSync(localesRoot)
        .filter((file) => file.endsWith(".ts"))
        .sort()
        .map((file) => {
          const locale = file.slice(0, -3);
          return [`./v4/locales/${locale}`, `./src/v4/locales/${file}`];
        })
    );
    const jsrLocaleExports = Object.fromEntries(
      Object.entries(jsrManifest.exports).filter(([subpath]) => subpath.startsWith("./v4/locales/"))
    );

    expect(jsrLocaleExports).toEqual(expectedLocaleExports);
  });

  it("keeps npm source and distribution wildcard targets aligned", () => {
    expect(npmManifest.zshy.exports["./v4/locales/*"]).toBe("./src/v4/locales/*");
    expect(npmManifest.exports["./v4/locales/*"]).toEqual({
      "@zod/source": "./src/v4/locales/*",
      types: "./v4/locales/*",
      import: "./v4/locales/*",
      require: "./v4/locales/*",
    });
  });
});
