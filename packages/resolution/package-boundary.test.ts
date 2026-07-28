import jsrPackage from "../zod/jsr.json";
import npmPackage from "../zod/package.json";
import { describe, expect, it } from "vitest";

const npmSourceExports = Object.fromEntries(
  Object.entries(npmPackage.exports).map(([subpath, target]) => [
    subpath,
    typeof target === "string" ? target : target["@zod/source"],
  ])
);

describe("Zod package exports", () => {
  it("keeps npm, zshy, and JSR source entry points aligned", () => {
    expect(npmSourceExports).toEqual(npmPackage.zshy.exports);

    const sourceExports = Object.entries(npmPackage.zshy.exports);
    const exactSourceExports = sourceExports.filter(([subpath]) => !subpath.includes("*"));

    for (const entry of exactSourceExports) {
      expect(Object.entries(jsrPackage.exports)).toContainEqual(entry);
    }

    const sourceSubpaths = new Set(Object.keys(npmPackage.zshy.exports));
    const jsrWildcardExports = Object.entries(jsrPackage.exports).filter(
      ([subpath]) => !sourceSubpaths.has(subpath)
    );

    for (const [subpath, target] of jsrWildcardExports) {
      const locale = subpath.replace("./v4/locales/", "");
      expect(subpath).toBe(`./v4/locales/${locale}`);
      expect(target).toBe(`./src/v4/locales/${locale}.ts`);
    }
  });
});
