import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

type ConditionalExport = Record<string, string>;
type ExportMap = Record<string, string | ConditionalExport>;

interface ZodPackageJson {
  exports: ExportMap;
  zshy: {
    exports: Record<string, string>;
  };
}

interface JsrConfig {
  exports: Record<string, string>;
}

const packageRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../zod");
const packageJson = JSON.parse(readFileSync(path.join(packageRoot, "package.json"), "utf8")) as ZodPackageJson;
const jsrConfig = JSON.parse(readFileSync(path.join(packageRoot, "jsr.json"), "utf8")) as JsrConfig;

const sortedKeys = (value: object) => Object.keys(value).sort();

describe("Zod package exports", () => {
  it("keeps npm and zshy public subpaths synchronized", () => {
    expect(sortedKeys(packageJson.exports)).toEqual(sortedKeys(packageJson.zshy.exports));

    for (const [subpath, sourceTarget] of Object.entries(packageJson.zshy.exports)) {
      const npmTarget = packageJson.exports[subpath];
      const npmSourceTarget = typeof npmTarget === "string" ? npmTarget : npmTarget?.["@zod/source"];
      expect(npmSourceTarget, `${subpath} must resolve to the same source in npm and zshy`).toBe(sourceTarget);
    }
  });

  it("keeps shared JSR subpaths aligned with zshy", () => {
    for (const [subpath, sourceTarget] of Object.entries(packageJson.zshy.exports)) {
      if (!subpath.includes("*")) {
        expect(jsrConfig.exports[subpath], `${subpath} must resolve to the same source in JSR and zshy`).toBe(
          sourceTarget
        );
      }
    }
  });

  it("exports every locale through JSR and points every JSR export at a file", () => {
    const localeDirectory = path.join(packageRoot, "src/v4/locales");
    const expectedLocaleSubpaths = readdirSync(localeDirectory)
      .filter((fileName) => fileName.endsWith(".ts"))
      .map((fileName) => `./v4/locales/${fileName.slice(0, -3)}`)
      .sort();
    const actualLocaleSubpaths = Object.keys(jsrConfig.exports)
      .filter((subpath) => subpath.startsWith("./v4/locales/"))
      .sort();

    expect(actualLocaleSubpaths).toEqual(expectedLocaleSubpaths);

    for (const [subpath, target] of Object.entries(jsrConfig.exports)) {
      expect(existsSync(path.resolve(packageRoot, target)), `${subpath} points to missing file ${target}`).toBe(true);
    }
  });
});
