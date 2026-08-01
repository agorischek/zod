import { describe, expect, it } from "vitest";
import jsrJson from "../zod/jsr.json";
import packageJson from "../zod/package.json";
import * as locales from "../zod/src/v4/locales/index.js";

const sourceExports: Record<string, string> = packageJson.zshy.exports;
const npmExports: Record<string, string | Record<string, string>> = packageJson.exports;
const jsrExports: Record<string, string> = jsrJson.exports;

describe("Zod package exports", () => {
  it("keeps npm, zshy, and JSR entrypoints aligned", () => {
    expect(Object.keys(npmExports).sort()).toEqual(Object.keys(sourceExports).sort());

    for (const [specifier, sourceTarget] of Object.entries(sourceExports)) {
      const npmTarget = npmExports[specifier];
      expect(npmTarget, `${specifier} is missing from package.json exports`).toBeDefined();

      if (typeof npmTarget === "string") {
        expect(npmTarget).toBe(sourceTarget);
      } else {
        expect(npmTarget["@zod/source"]).toBe(sourceTarget);
      }

      if (!specifier.includes("*")) {
        expect(jsrExports[specifier], `${specifier} is missing from jsr.json exports`).toBe(sourceTarget);
      }
    }

    const fixedSourceSpecifiers = Object.keys(sourceExports)
      .filter((specifier) => !specifier.includes("*"))
      .sort();
    const fixedJsrSpecifiers = Object.keys(jsrExports)
      .filter((specifier) => !specifier.startsWith("./v4/locales/"))
      .sort();

    expect(fixedJsrSpecifiers).toEqual(fixedSourceSpecifiers);
  });

  it("exports every public v4 locale through JSR", () => {
    const localeFileNames: Record<string, string> = {
      frCA: "fr-CA",
      zhCN: "zh-CN",
      zhTW: "zh-TW",
    };
    const expectedLocaleSpecifiers = [
      "./v4/locales/index",
      ...Object.keys(locales).map((locale) => `./v4/locales/${localeFileNames[locale] ?? locale}`),
    ].sort();
    const actualLocaleSpecifiers = Object.keys(jsrExports)
      .filter((specifier) => specifier.startsWith("./v4/locales/"))
      .sort();

    expect(actualLocaleSpecifiers).toEqual(expectedLocaleSpecifiers);
  });
});
