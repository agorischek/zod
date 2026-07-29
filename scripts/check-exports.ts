import { readFileSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

type ConditionalExport = Record<"@zod/source" | "types" | "import" | "require", string>;
type PackageJson = {
  exports: Record<string, string | ConditionalExport>;
  zshy: { exports: Record<string, string> };
};
type JsrJson = { exports: Record<string, string> };

const scriptsDirectory = fileURLToPath(new URL(".", import.meta.url));
const packageDirectory = join(scriptsDirectory, "..", "packages", "zod");

function readJson<T>(path: string): T {
  return JSON.parse(readFileSync(path, "utf8")) as T;
}

function assertEqual(actual: string, expected: string, label: string): void {
  if (actual !== expected) {
    throw new Error(`${label}: expected ${JSON.stringify(expected)}, received ${JSON.stringify(actual)}`);
  }
}

function assertSameKeys(actual: Record<string, unknown>, expected: Record<string, unknown>, label: string): void {
  const actualKeys = Object.keys(actual).sort();
  const expectedKeys = Object.keys(expected).sort();
  if (JSON.stringify(actualKeys) !== JSON.stringify(expectedKeys)) {
    const missing = expectedKeys.filter((key) => !actualKeys.includes(key));
    const unexpected = actualKeys.filter((key) => !expectedKeys.includes(key));
    throw new Error(`${label}: missing [${missing.join(", ")}], unexpected [${unexpected.join(", ")}]`);
  }
}

export function checkPackageExports(): void {
  const packageJson = readJson<PackageJson>(join(packageDirectory, "package.json"));
  const jsrJson = readJson<JsrJson>(join(packageDirectory, "jsr.json"));

  assertSameKeys(packageJson.exports, packageJson.zshy.exports, "npm and zshy export subpaths differ");

  for (const [subpath, sourceTarget] of Object.entries(packageJson.zshy.exports)) {
    const npmTarget = packageJson.exports[subpath];
    if (npmTarget === undefined) {
      throw new Error(`npm export ${subpath} is missing`);
    }

    if (typeof npmTarget === "string") {
      assertEqual(npmTarget, sourceTarget, `npm export ${subpath}`);
      continue;
    }

    for (const condition of ["@zod/source", "types", "import", "require"] as const) {
      if (typeof npmTarget[condition] !== "string") {
        throw new Error(`npm export ${subpath} is missing its ${condition} condition`);
      }
    }
    assertEqual(npmTarget["@zod/source"], sourceTarget, `npm source export ${subpath}`);
  }

  const expectedJsrExports: Record<string, string> = {};
  for (const [subpath, target] of Object.entries(packageJson.zshy.exports)) {
    if (!subpath.includes("*")) {
      expectedJsrExports[subpath] = target;
    }
  }

  const localesDirectory = join(packageDirectory, "src", "v4", "locales");
  for (const fileName of readdirSync(localesDirectory).filter((fileName) => fileName.endsWith(".ts")).sort()) {
    const locale = fileName.slice(0, -3);
    expectedJsrExports[`./v4/locales/${locale}`] = `./src/v4/locales/${fileName}`;
  }

  assertSameKeys(jsrJson.exports, expectedJsrExports, "JSR exports do not match the public source entrypoints");
  for (const [subpath, expectedTarget] of Object.entries(expectedJsrExports)) {
    const jsrTarget = jsrJson.exports[subpath];
    if (jsrTarget === undefined) {
      throw new Error(`JSR export ${subpath} is missing`);
    }
    assertEqual(jsrTarget, expectedTarget, `JSR export ${subpath}`);
  }
}

const entrypoint = process.argv[1];
if (entrypoint && pathToFileURL(resolve(entrypoint)).href === import.meta.url) {
  checkPackageExports();
  console.log("Package export maps match across npm, zshy, and JSR.");
}
