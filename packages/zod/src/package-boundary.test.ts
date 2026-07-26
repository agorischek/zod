import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, test } from "vitest";

type ConditionalExport = {
  "@zod/source": string;
  types: string;
  import: string;
  require: string;
};

type PackageManifest = {
  exports: Record<string, string | ConditionalExport>;
  zshy: {
    exports: Record<string, string>;
  };
};

type JsrManifest = {
  exports: Record<string, string>;
};

const packageRoot = fileURLToPath(new URL("../", import.meta.url));

function readJson<T>(filename: string): T {
  return JSON.parse(readFileSync(join(packageRoot, filename), "utf8")) as T;
}

const packageManifest = readJson<PackageManifest>("package.json");
const jsrManifest = readJson<JsrManifest>("jsr.json");

describe("package export boundary", () => {
  test("npm, zshy, and JSR expose the same source entry points", () => {
    const npmSourceExports = Object.fromEntries(
      Object.entries(packageManifest.exports).map(([subpath, target]) => [
        subpath,
        typeof target === "string" ? target : target["@zod/source"],
      ])
    );
    expect(npmSourceExports).toEqual(packageManifest.zshy.exports);

    const sharedJsrExports = Object.fromEntries(
      Object.entries(jsrManifest.exports).filter(([subpath]) => !subpath.startsWith("./v4/locales/"))
    );
    const sharedZshyExports = Object.fromEntries(
      Object.entries(packageManifest.zshy.exports).filter(([subpath]) => subpath !== "./v4/locales/*")
    );
    expect(sharedJsrExports).toEqual(sharedZshyExports);
  });

  test("JSR exports every locale source file", () => {
    const localeDirectory = join(packageRoot, "src", "v4", "locales");
    const expectedLocaleExports = Object.fromEntries(
      readdirSync(localeDirectory)
        .filter((filename) => filename.endsWith(".ts"))
        .sort()
        .map((filename) => {
          const name = filename.slice(0, -3);
          return [`./v4/locales/${name}`, `./src/v4/locales/${filename}`];
        })
    );
    const jsrLocaleExports = Object.fromEntries(
      Object.entries(jsrManifest.exports).filter(([subpath]) => subpath.startsWith("./v4/locales/"))
    );

    expect(jsrLocaleExports).toEqual(expectedLocaleExports);
  });
});
