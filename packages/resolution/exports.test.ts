import { describe, expect, it } from "vitest";
import jsrManifest from "../zod/jsr.json";
import packageManifest from "../zod/package.json";
import * as locales from "../zod/src/v4/locales/index.js";

const localeFileNames: Record<string, string> = {
  frCA: "fr-CA",
  zhCN: "zh-CN",
  zhTW: "zh-TW",
};

describe("zod package exports", () => {
  it("keeps npm, zshy, and JSR source entrypoints aligned", () => {
    const sourceExports = packageManifest.zshy.exports;

    const npmSourceExports = Object.fromEntries(
      Object.entries(packageManifest.exports).map(([subpath, target]) => [
        subpath,
        typeof target === "string" ? target : target["@zod/source"],
      ])
    );

    expect(npmSourceExports).toEqual(sourceExports);

    const localeWildcard = "./v4/locales/*";
    const fixedSourceExports = Object.fromEntries(
      Object.entries(sourceExports).filter(([subpath]) => subpath !== localeWildcard)
    );
    const localeExports = Object.fromEntries(
      ["index", ...Object.keys(locales)].map((locale) => {
        const fileName = localeFileNames[locale] ?? locale;
        return [`./v4/locales/${fileName}`, `./src/v4/locales/${fileName}.ts`];
      })
    );

    expect(sourceExports).toHaveProperty(localeWildcard);
    expect(jsrManifest.exports).toEqual({ ...fixedSourceExports, ...localeExports });
  });
});
