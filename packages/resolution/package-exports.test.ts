import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

type ConditionalExport = Record<string, string>;
type ExportTarget = string | ConditionalExport;

type PackageManifest = {
  exports: Record<string, ExportTarget>;
  zshy: {
    exports: Record<string, string>;
  };
};

type JsrManifest = {
  exports: Record<string, string>;
};

const zodRoot = fileURLToPath(new URL("../zod/", import.meta.url));
const packageManifest = JSON.parse(readFileSync(join(zodRoot, "package.json"), "utf8")) as PackageManifest;
const jsrManifest = JSON.parse(readFileSync(join(zodRoot, "jsr.json"), "utf8")) as JsrManifest;

function sourceTarget(target: ExportTarget): string | undefined {
  return typeof target === "string" ? target : target["@zod/source"];
}

describe("Zod package exports", () => {
  it("keeps build and npm source exports in sync", () => {
    const npmSourceExports = Object.fromEntries(
      Object.entries(packageManifest.exports).map(([subpath, target]) => [subpath, sourceTarget(target)])
    );

    expect(npmSourceExports).toEqual(packageManifest.zshy.exports);
  });

  it("keeps shared JSR exports aligned with npm source exports", () => {
    for (const [subpath, target] of Object.entries(jsrManifest.exports)) {
      expect(existsSync(join(zodRoot, target)), `${subpath} targets missing file ${target}`).toBe(true);

      if (!subpath.startsWith("./v4/locales/")) {
        expect(sourceTarget(packageManifest.exports[subpath]), `${subpath} differs across package manifests`).toBe(target);
      }
    }
  });

  it("exports every v4 locale through JSR", () => {
    const localeDirectory = join(zodRoot, "src/v4/locales");
    const localeTargets = readdirSync(localeDirectory)
      .filter((filename) => filename.endsWith(".ts"))
      .map((filename) => `./src/v4/locales/${filename}`)
      .sort();
    const jsrLocaleTargets = Object.entries(jsrManifest.exports)
      .filter(([subpath]) => subpath.startsWith("./v4/locales/"))
      .map(([, target]) => target)
      .sort();

    expect(jsrLocaleTargets).toEqual(localeTargets);
  });
});
