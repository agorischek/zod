import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

function assertRecord(value: unknown, label: string): asserts value is Record<string, unknown> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    throw new Error(`${label} must be an object`);
  }
}

function assertStringRecord(value: unknown, label: string): asserts value is Record<string, string> {
  assertRecord(value, label);
  for (const [key, entry] of Object.entries(value)) {
    if (typeof entry !== "string") {
      throw new Error(`${label}[${JSON.stringify(key)}] must be a string`);
    }
  }
}

function assertSameKeys(actual: Record<string, unknown>, expected: Record<string, unknown>, label: string): void {
  const actualKeys = Object.keys(actual).sort();
  const expectedKeys = Object.keys(expected).sort();
  if (JSON.stringify(actualKeys) !== JSON.stringify(expectedKeys)) {
    throw new Error(`${label} differ:\nexpected ${expectedKeys.join(", ")}\nreceived ${actualKeys.join(", ")}`);
  }
}

export function validatePackageExports(packageJson: unknown, jsrJson: unknown, localeFiles: string[]): void {
  assertRecord(packageJson, "package.json");
  assertRecord(packageJson.zshy, "package.json zshy");
  assertStringRecord(packageJson.zshy.exports, "package.json zshy exports");
  assertRecord(packageJson.exports, "package.json exports");
  assertRecord(jsrJson, "jsr.json");
  assertStringRecord(jsrJson.exports, "jsr.json exports");

  const sourceExports = packageJson.zshy.exports;
  const npmExports = packageJson.exports;
  const jsrExports = jsrJson.exports;

  assertSameKeys(npmExports, sourceExports, "npm and zshy export keys");

  for (const [subpath, sourceTarget] of Object.entries(sourceExports)) {
    const npmTarget = npmExports[subpath];
    if (typeof npmTarget === "string") {
      if (npmTarget !== sourceTarget) {
        throw new Error(`npm export ${subpath} does not match its zshy source target`);
      }
    } else {
      assertRecord(npmTarget, `npm export ${subpath}`);
      if (npmTarget["@zod/source"] !== sourceTarget) {
        throw new Error(`npm export ${subpath} does not match its zshy source target`);
      }
    }

    if (!subpath.includes("*") && jsrExports[subpath] !== sourceTarget) {
      throw new Error(`JSR export ${subpath} does not match its zshy source target`);
    }
  }

  const localePrefix = "./v4/locales/";
  const expectedLocaleExports = Object.fromEntries(
    localeFiles
      .filter((file) => file.endsWith(".ts"))
      .map((file) => [localePrefix + file.slice(0, -3), `./src/v4/locales/${file}`])
  );
  const actualLocaleExports = Object.fromEntries(
    Object.entries(jsrExports).filter(([subpath]) => subpath.startsWith(localePrefix))
  );

  assertSameKeys(actualLocaleExports, expectedLocaleExports, "JSR locale exports and locale source files");
  for (const [subpath, sourceTarget] of Object.entries(expectedLocaleExports)) {
    if (actualLocaleExports[subpath] !== sourceTarget) {
      throw new Error(`JSR locale export ${subpath} does not target ${sourceTarget}`);
    }
  }
}

export function checkPackageExports(zodPackagePath: string): void {
  const packageJson: unknown = JSON.parse(readFileSync(join(zodPackagePath, "package.json"), "utf8"));
  const jsrJson: unknown = JSON.parse(readFileSync(join(zodPackagePath, "jsr.json"), "utf8"));
  const localeFiles = readdirSync(join(zodPackagePath, "src", "v4", "locales"));
  validatePackageExports(packageJson, jsrJson, localeFiles);
}
