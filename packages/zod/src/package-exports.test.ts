import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { expect, test } from "vitest";

type ExportConditions = {
  "@zod/source": string;
  types: string;
  import: string;
  require: string;
};

type PackageManifest = {
  zshy: { exports: Record<string, string> };
  exports: Record<string, string | ExportConditions>;
};

type JsrManifest = {
  exports: Record<string, string>;
};

const packageRoot = fileURLToPath(new URL("..", import.meta.url));
const packageManifest = JSON.parse(
  readFileSync(join(packageRoot, "package.json"), "utf8")
) as PackageManifest;
const jsrManifest = JSON.parse(readFileSync(join(packageRoot, "jsr.json"), "utf8")) as JsrManifest;

const localePatterns = [
  "./v4/locales/*.js",
  "./v4/locales/*.cjs",
  "./v4/locales/*",
];
const localeConditions: ExportConditions = {
  "@zod/source": "./src/v4/locales/*.ts",
  types: "./v4/locales/*.d.cts",
  import: "./v4/locales/*.js",
  require: "./v4/locales/*.cjs",
};

test("locale subpaths resolve for extensionless, ESM, and CommonJS consumers", () => {
  for (const pattern of localePatterns) {
    expect(packageManifest.zshy.exports[pattern]).toBe("./src/v4/locales/*.ts");
    expect(packageManifest.exports[pattern]).toEqual(localeConditions);
  }
});

test("JSR exports every locale source module", () => {
  const localeDirectory = join(packageRoot, "src", "v4", "locales");
  const expectedExports = Object.fromEntries(
    readdirSync(localeDirectory)
      .filter((file) => file.endsWith(".ts"))
      .sort()
      .map((file) => {
        const locale = file.slice(0, -3);
        return [`./v4/locales/${locale}`, `./src/v4/locales/${file}`];
      })
  );
  const localeExports = Object.fromEntries(
    Object.entries(jsrManifest.exports).filter(([subpath]) => subpath.startsWith("./v4/locales/"))
  );

  expect(localeExports).toEqual(expectedExports);
});
