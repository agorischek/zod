import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

interface ConditionalExport {
  "@zod/source": string;
  types: string;
  import: string;
  require: string;
}

interface PackageJson {
  exports: Record<string, string | ConditionalExport>;
  zshy: {
    exports: Record<string, string>;
  };
}

interface JsrJson {
  exports: Record<string, string>;
}

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const zodPackagePath = path.join(__dirname, "..", "zod");
const packageJson: PackageJson = JSON.parse(readFileSync(path.join(zodPackagePath, "package.json"), "utf8"));
const jsrJson: JsrJson = JSON.parse(readFileSync(path.join(zodPackagePath, "jsr.json"), "utf8"));

const npmExportKeys = Object.keys(packageJson.exports);
const localePrefix = "./v4/locales/";

describe("Zod package exports", () => {
  it("keeps npm and zshy public subpaths aligned", () => {
    expect(Object.keys(packageJson.zshy.exports)).toEqual(npmExportKeys);

    for (const subpath of npmExportKeys) {
      const sourceTarget = packageJson.zshy.exports[subpath];
      const npmTarget = packageJson.exports[subpath];

      if (typeof npmTarget === "string") {
        expect(npmTarget).toBe(sourceTarget);
        continue;
      }

      const outputTarget = sourceTarget.replace("./src/", "./").replace(/\.ts$/, "");
      const isWildcard = outputTarget.endsWith("*");

      expect(npmTarget).toEqual({
        "@zod/source": sourceTarget,
        types: isWildcard ? outputTarget : `${outputTarget}.d.cts`,
        import: isWildcard ? outputTarget : `${outputTarget}.js`,
        require: isWildcard ? outputTarget : `${outputTarget}.cjs`,
      });
    }
  });

  it("keeps JSR exports equivalent to npm exports", () => {
    const npmExplicitExports = npmExportKeys.filter((subpath) => subpath !== `${localePrefix}*`);
    const jsrExplicitExports = Object.keys(jsrJson.exports).filter(
      (subpath) => !subpath.startsWith(localePrefix) || subpath === "./v4/locales"
    );
    expect(jsrExplicitExports).toEqual(npmExplicitExports);

    const localeSubpaths = readdirSync(path.join(zodPackagePath, "src", "v4", "locales"))
      .filter((fileName) => fileName.endsWith(".ts"))
      .map((fileName) => `${localePrefix}${fileName.slice(0, -3)}`)
      .sort();
    const jsrLocaleSubpaths = Object.keys(jsrJson.exports)
      .filter((subpath) => subpath.startsWith(localePrefix))
      .sort();

    expect(jsrLocaleSubpaths).toEqual(localeSubpaths);
    for (const subpath of jsrLocaleSubpaths) {
      expect(jsrJson.exports[subpath]).toBe(`./src/${subpath.slice(2)}.ts`);
    }
  });
});
