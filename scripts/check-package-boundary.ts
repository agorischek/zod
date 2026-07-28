import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

type JsonRecord = Record<string, unknown>;

function getRecord(value: unknown, label: string): JsonRecord {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    throw new Error(`${label} must be an object`);
  }
  return value as JsonRecord;
}

function getSourceTarget(value: unknown, label: string): string {
  if (typeof value === "string") return value;

  const conditions = getRecord(value, label);
  const sourceTarget = conditions["@zod/source"];
  if (typeof sourceTarget !== "string") {
    throw new Error(`${label} must define an @zod/source target`);
  }
  return sourceTarget;
}

function compareKeys(left: JsonRecord, right: JsonRecord, leftLabel: string, rightLabel: string): string[] {
  const leftKeys = Object.keys(left).sort();
  const rightKeys = Object.keys(right).sort();
  if (leftKeys.join("\n") === rightKeys.join("\n")) return [];

  return [`${leftLabel} keys (${leftKeys.join(", ")}) do not match ${rightLabel} keys (${rightKeys.join(", ")})`];
}

export function validatePackageBoundary(
  packageManifest: unknown,
  jsrManifest: unknown,
  localeFiles: readonly string[]
): string[] {
  const packageJson = getRecord(packageManifest, "package.json");
  const jsrJson = getRecord(jsrManifest, "jsr.json");
  const npmExports = getRecord(packageJson.exports, "package.json exports");
  const zshy = getRecord(packageJson.zshy, "package.json zshy");
  const zshyExports = getRecord(zshy.exports, "package.json zshy exports");
  const jsrExports = getRecord(jsrJson.exports, "jsr.json exports");
  const errors = compareKeys(npmExports, zshyExports, "npm export", "zshy export");

  for (const [subpath, npmExport] of Object.entries(npmExports)) {
    const npmSourceTarget = getSourceTarget(npmExport, `npm export ${subpath}`);
    if (zshyExports[subpath] !== npmSourceTarget) {
      errors.push(`zshy export ${subpath} must target ${npmSourceTarget}`);
    }

    if (!subpath.includes("*") && jsrExports[subpath] !== npmSourceTarget) {
      errors.push(`JSR export ${subpath} must target ${npmSourceTarget}`);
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

  errors.push(...compareKeys(expectedLocaleExports, actualLocaleExports, "locale source", "JSR locale export"));
  for (const [subpath, target] of Object.entries(expectedLocaleExports)) {
    if (actualLocaleExports[subpath] !== target) {
      errors.push(`JSR locale export ${subpath} must target ${target}`);
    }
  }

  return errors;
}

export function checkPackageBoundary(): void {
  const scriptsPath = fileURLToPath(new URL(".", import.meta.url));
  const zodPackagePath = join(scriptsPath, "..", "packages", "zod");
  const packageJson: unknown = JSON.parse(readFileSync(join(zodPackagePath, "package.json"), "utf8"));
  const jsrJson: unknown = JSON.parse(readFileSync(join(zodPackagePath, "jsr.json"), "utf8"));
  const localeFiles = readdirSync(join(zodPackagePath, "src", "v4", "locales"));
  const errors = validatePackageBoundary(packageJson, jsrJson, localeFiles);

  if (errors.length > 0) {
    throw new Error(`Zod package boundary is inconsistent:\n- ${errors.join("\n- ")}`);
  }
}
