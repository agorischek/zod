import { existsSync, readFileSync, readdirSync } from "node:fs";
import { basename, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

type ExportConditions = Record<string, string>;
type ExportMap = Record<string, string | ExportConditions>;

interface PackageManifest {
  exports: ExportMap;
  zshy: {
    exports: Record<string, string>;
  };
}

interface JsrManifest {
  exports: Record<string, string>;
}

const zodRoot = fileURLToPath(new URL("../zod/", import.meta.url));
const packageManifest = readJson<PackageManifest>("package.json");
const jsrManifest = readJson<JsrManifest>("jsr.json");

function readJson<T>(path: string): T {
  return JSON.parse(readFileSync(resolve(zodRoot, path), "utf8")) as T;
}

function withoutLocaleModules(exports: Record<string, string>): Record<string, string> {
  return Object.fromEntries(
    Object.entries(exports).filter(([subpath]) => subpath === "./v4/locales" || !subpath.startsWith("./v4/locales/"))
  );
}

describe("Zod package exports", () => {
  it("keeps exact source entry points aligned between npm, zshy, and JSR", () => {
    const zshyExports = Object.fromEntries(
      Object.entries(packageManifest.zshy.exports).filter(([subpath]) => !subpath.includes("*"))
    );

    expect(withoutLocaleModules(jsrManifest.exports)).toEqual(zshyExports);
    expect(
      Object.keys(packageManifest.exports)
        .filter((subpath) => !subpath.includes("*"))
        .sort()
    ).toEqual(Object.keys(zshyExports).sort());

    for (const [subpath, sourceTarget] of Object.entries(zshyExports)) {
      const npmTarget = packageManifest.exports[subpath];
      expect(typeof npmTarget === "string" ? npmTarget : npmTarget["@zod/source"], subpath).toBe(sourceTarget);
    }
  });

  it("points every source export at an existing file", () => {
    const sourceTargets = [
      ...Object.entries(packageManifest.zshy.exports),
      ...Object.entries(jsrManifest.exports),
    ].filter(([subpath]) => !subpath.includes("*"));

    for (const [subpath, target] of sourceTargets) {
      expect(existsSync(resolve(zodRoot, target)), `${subpath} points to missing ${target}`).toBe(true);
    }
  });

  it("publishes every locale module through JSR", () => {
    const localeModules = readdirSync(resolve(zodRoot, "src/v4/locales"), { withFileTypes: true })
      .filter((entry) => entry.isFile() && entry.name.endsWith(".ts"))
      .map((entry) => `./v4/locales/${basename(entry.name, ".ts")}`)
      .sort();
    const jsrLocaleExports = Object.keys(jsrManifest.exports)
      .filter((subpath) => subpath.startsWith("./v4/locales/"))
      .sort();

    expect(jsrLocaleExports).toEqual(localeModules);
  });

  it("retains source, types, import, and require conditions for runtime exports", () => {
    for (const [subpath, target] of Object.entries(packageManifest.exports)) {
      if (typeof target === "string") {
        expect(subpath).toBe("./package.json");
        continue;
      }

      expect(Object.keys(target), subpath).toEqual(["@zod/source", "types", "import", "require"]);
    }
  });
});
