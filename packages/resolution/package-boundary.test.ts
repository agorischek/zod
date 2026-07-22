import { existsSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

type ConditionalExport = Record<"@zod/source" | "types" | "import" | "require", string>;
type PackageExport = string | ConditionalExport;

interface PackageManifest {
  exports: Record<string, PackageExport>;
  zshy: {
    exports: Record<string, string>;
  };
}

interface JsrManifest {
  exports: Record<string, string>;
}

const zodRoot = fileURLToPath(new URL("../zod/", import.meta.url));
const packageManifest = JSON.parse(readFileSync(path.join(zodRoot, "package.json"), "utf8")) as PackageManifest;
const jsrManifest = JSON.parse(readFileSync(path.join(zodRoot, "jsr.json"), "utf8")) as JsrManifest;

describe("zod package boundary", () => {
  it("keeps exact public exports aligned across build, npm, and JSR manifests", () => {
    const exactSourceExports = Object.entries(packageManifest.zshy.exports).filter(([subpath]) => !subpath.includes("*"));

    for (const [subpath, sourceTarget] of exactSourceExports) {
      expect(jsrManifest.exports[subpath], `${subpath} is missing or different in jsr.json`).toBe(sourceTarget);

      const npmExport = packageManifest.exports[subpath];
      expect(npmExport, `${subpath} is missing from the npm exports map`).toBeDefined();
      expect(existsSync(path.join(zodRoot, sourceTarget)), `${sourceTarget} does not exist`).toBe(true);

      if (typeof npmExport !== "string") {
        expect(Object.keys(npmExport), `${subpath} has unsafe npm condition ordering`).toEqual([
          "@zod/source",
          "types",
          "import",
          "require",
        ]);
        expect(npmExport["@zod/source"]).toBe(sourceTarget);
      }
    }
  });

  it("publishes every source locale through the JSR locale boundary", () => {
    const localeDirectory = path.join(zodRoot, "src/v4/locales");
    const localeFiles = readdirSync(localeDirectory)
      .filter((file) => file.endsWith(".ts"))
      .sort();

    const jsrLocaleExports = Object.entries(jsrManifest.exports)
      .filter(([subpath]) => subpath.startsWith("./v4/locales/"))
      .sort(([left], [right]) => left.localeCompare(right));

    expect(jsrLocaleExports).toEqual(
      localeFiles.map((file) => [
        `./v4/locales/${file.slice(0, -3)}`,
        `./src/v4/locales/${file}`,
      ])
    );
  });
});
