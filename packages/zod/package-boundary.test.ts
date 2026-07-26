import { describe, expect, it } from "vitest";
import jsrJson from "./jsr.json" with { type: "json" };
import packageJson from "./package.json" with { type: "json" };

type ConditionalExport = {
  "@zod/source": string;
  types: string;
  import: string;
  require: string;
};

const npmExports: Record<string, string | ConditionalExport> = packageJson.exports;
const sourceExports: Record<string, string> = packageJson.zshy.exports;
const jsrExports: Record<string, string> = jsrJson.exports;
const localePrefix = "./v4/locales/";

describe("package exports", () => {
  it("keeps npm and source entrypoints aligned", () => {
    expect(Object.keys(npmExports)).toEqual(Object.keys(sourceExports));

    for (const [subpath, target] of Object.entries(npmExports)) {
      const sourceTarget = typeof target === "string" ? target : target["@zod/source"];
      expect(sourceExports[subpath]).toBe(sourceTarget);
    }
  });

  it("keeps JSR entrypoints aligned with the package exports", () => {
    const fixedSourceExports = Object.entries(sourceExports).filter(([subpath]) => subpath !== `${localePrefix}*`);
    const fixedJsrExports = Object.entries(jsrExports).filter(([subpath]) => !subpath.startsWith(localePrefix));

    expect(fixedJsrExports).toEqual(fixedSourceExports);
  });

  it("maps JSR locale entrypoints through the npm locale wildcard", () => {
    const jsrLocaleExports = Object.entries(jsrExports).filter(([subpath]) => subpath.startsWith(localePrefix));

    expect(jsrLocaleExports.length).toBeGreaterThan(0);
    for (const [subpath, target] of jsrLocaleExports) {
      expect(target).toBe(`./src/${subpath.slice(2)}.ts`);
    }
  });
});
