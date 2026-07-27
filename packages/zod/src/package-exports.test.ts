import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { expect, test } from "vitest";

type JsrManifest = {
  exports: Record<string, string>;
};

type PackageManifest = {
  zshy: {
    exports: Record<string, string>;
  };
};

const packageRoot = fileURLToPath(new URL("../", import.meta.url));

function readManifest<T>(name: string): T {
  return JSON.parse(readFileSync(join(packageRoot, name), "utf8")) as T;
}

test("JSR exports mirror the npm source exports", () => {
  const packageManifest = readManifest<PackageManifest>("package.json");
  const jsrManifest = readManifest<JsrManifest>("jsr.json");
  const localeModules = readdirSync(join(packageRoot, "src", "v4", "locales"))
    .filter((name) => name.endsWith(".ts") && !name.endsWith(".test.ts"))
    .map((name) => name.slice(0, -3));

  const expectedExports = Object.fromEntries(
    Object.entries(packageManifest.zshy.exports).flatMap(([subpath, target]) => {
      if (!subpath.includes("*")) return [[subpath, target]];

      return localeModules.map((locale) => [subpath.replace("*", locale), target.replace("*", `${locale}.ts`)]);
    })
  );

  expect(jsrManifest.exports).toEqual(expectedExports);
});
