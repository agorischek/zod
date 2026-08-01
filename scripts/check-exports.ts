import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

type ConditionalExport = Record<string, string>;
type PackageManifest = {
  exports: Record<string, string | ConditionalExport>;
  zshy: { exports: Record<string, string> };
};
type JsrManifest = { exports: Record<string, string> };

const root = join(fileURLToPath(new URL(".", import.meta.url)), "..");
const packageRoot = join(root, "packages", "zod");
const packageJson = JSON.parse(readFileSync(join(packageRoot, "package.json"), "utf8")) as PackageManifest;
const jsrJson = JSON.parse(readFileSync(join(packageRoot, "jsr.json"), "utf8")) as JsrManifest;

for (const [subpath, source] of Object.entries(packageJson.zshy.exports)) {
  if (subpath.includes("*")) continue;

  const npmExport = packageJson.exports[subpath];
  const npmSource = typeof npmExport === "string" ? npmExport : npmExport?.["@zod/source"];
  if (npmSource !== source || jsrJson.exports[subpath] !== source) {
    throw new Error(
      `Export ${subpath} must target ${source} in zshy, npm @zod/source, and JSR (npm: ${npmSource}, JSR: ${jsrJson.exports[subpath]})`,
    );
  }
}

const localeDirectory = join(packageRoot, "src", "v4", "locales");
const expectedLocaleExports = readdirSync(localeDirectory)
  .filter((file) => file.endsWith(".ts"))
  .map((file) => `./v4/locales/${file.slice(0, -3)}`)
  .sort();
const actualLocaleExports = Object.keys(jsrJson.exports)
  .filter((subpath) => subpath.startsWith("./v4/locales/"))
  .sort();

if (JSON.stringify(actualLocaleExports) !== JSON.stringify(expectedLocaleExports)) {
  throw new Error(
    `JSR locale exports must match src/v4/locales/*.ts\nExpected: ${expectedLocaleExports.join(", ")}\nActual: ${actualLocaleExports.join(", ")}`,
  );
}

console.log(`Package exports match across npm, zshy, and JSR (${actualLocaleExports.length} locales)`);
