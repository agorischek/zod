import { describe, expect, it } from "vitest";
import jsrJson from "./jsr.json" with { type: "json" };
import packageJson from "./package.json" with { type: "json" };

const localePrefix = "./v4/locales/";

function sourceExports(exports: typeof packageJson.exports) {
  return Object.fromEntries(
    Object.entries(exports).map(([subpath, target]) => [
      subpath,
      typeof target === "string" ? target : target["@zod/source"],
    ])
  );
}

describe("package export boundaries", () => {
  it("keeps npm, zshy, and JSR source exports aligned", () => {
    expect(sourceExports(packageJson.exports)).toEqual(packageJson.zshy.exports);

    const sharedJsrExports = Object.fromEntries(
      Object.entries(jsrJson.exports).filter(([subpath]) => !subpath.startsWith(localePrefix))
    );
    const sharedSourceExports = Object.fromEntries(
      Object.entries(packageJson.zshy.exports).filter(([subpath]) => subpath !== `${localePrefix}*`)
    );

    expect(sharedJsrExports).toEqual(sharedSourceExports);
  });

  it("keeps enumerated JSR locale exports on the locale source boundary", () => {
    const localeExports = Object.entries(jsrJson.exports).filter(([subpath]) => subpath.startsWith(localePrefix));

    expect(localeExports.length).toBeGreaterThan(0);
    for (const [subpath, target] of localeExports) {
      expect(target).toBe(`./src/v4/locales/${subpath.slice(localePrefix.length)}.ts`);
    }
  });
});
