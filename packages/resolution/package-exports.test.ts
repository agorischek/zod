import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

type ConditionalExport = Record<string, string>;
type ExportMap = Record<string, string | ConditionalExport>;

interface PackageJson {
  exports: ExportMap;
  zshy: {
    exports: Record<string, string>;
  };
}

interface JsrJson {
  exports: Record<string, string>;
}

const zodRoot = fileURLToPath(new URL("../zod/", import.meta.url));
const packageJson: PackageJson = JSON.parse(readFileSync(join(zodRoot, "package.json"), "utf8"));
const jsrJson: JsrJson = JSON.parse(readFileSync(join(zodRoot, "jsr.json"), "utf8"));
const localePrefix = "./v4/locales/";

describe("Zod package exports", () => {
  it("keeps npm, source, and JSR entry points aligned", () => {
    expect(Object.keys(packageJson.exports).sort()).toEqual(Object.keys(packageJson.zshy.exports).sort());

    for (const [subpath, sourceTarget] of Object.entries(packageJson.zshy.exports)) {
      const npmTarget = packageJson.exports[subpath];
      const npmSourceTarget = typeof npmTarget === "string" ? npmTarget : npmTarget?.["@zod/source"];
      expect(npmSourceTarget, `${subpath} must resolve to the same source in npm and zshy`).toBe(sourceTarget);

      if (subpath !== `${localePrefix}*`) {
        expect(jsrJson.exports[subpath], `${subpath} must resolve to the same source in JSR`).toBe(sourceTarget);
      }
    }
  });

  it("exports every locale module through JSR without stale entries", () => {
    const localeFiles = readdirSync(join(zodRoot, "src/v4/locales"))
      .filter((file) => file.endsWith(".ts"))
      .sort();
    const expectedLocaleExports = Object.fromEntries(
      localeFiles.map((file) => [`${localePrefix}${file.slice(0, -3)}`, `./src/v4/locales/${file}`])
    );
    const localeExports = Object.fromEntries(
      Object.entries(jsrJson.exports).filter(([subpath]) => subpath.startsWith(localePrefix))
    );

    expect(localeExports).toEqual(expectedLocaleExports);
  });
});
