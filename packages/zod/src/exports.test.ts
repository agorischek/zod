import { describe, expect, it } from "vitest";
import packageJson from "../package.json";

const entrypoints = Object.entries(packageJson.exports).filter(
  ([subpath]) => subpath !== "./package.json" && !subpath.includes("*"),
);

describe("package exports", () => {
  it.each(entrypoints)("%s provides module-specific declarations", (_subpath, target) => {
    expect(target).toMatchObject({
      "@zod/source": expect.stringMatching(/^\.\/src\//),
      import: {
        types: expect.stringMatching(/\.d\.ts$/),
        default: expect.stringMatching(/\.js$/),
      },
      require: {
        types: expect.stringMatching(/\.d\.cts$/),
        default: expect.stringMatching(/\.cjs$/),
      },
    });
  });

  it("keeps locale wildcard targets extension-transparent", () => {
    expect(packageJson.exports["./v4/locales/*"]).toMatchObject({
      "@zod/source": "./src/v4/locales/*",
      import: {
        types: "./v4/locales/*",
        default: "./v4/locales/*",
      },
      require: {
        types: "./v4/locales/*",
        default: "./v4/locales/*",
      },
    });
  });
});
