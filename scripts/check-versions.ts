import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { version } from "../packages/zod/src/v4/core/versions.js";

type ExportConditions = {
  "@zod/source": string;
  types: string;
  import: string;
  require: string;
};

type PackageJson = {
  version: unknown;
  exports: Record<string, string | ExportConditions>;
  zshy: { exports: Record<string, string> };
};

type JsrJson = {
  version: unknown;
  exports: Record<string, string>;
};

const __dirname = fileURLToPath(new URL(".", import.meta.url));

// Get zod package path
const zodPackagePath = join(__dirname, "..", "packages", "zod");

// Read package.json version
const packageJsonPath = join(zodPackagePath, "package.json");
const packageJson = JSON.parse(readFileSync(packageJsonPath, "utf8")) as PackageJson;
const packageJsonVersion = packageJson.version;
if (typeof packageJsonVersion !== "string") {
  throw new Error("package.json version is not a string");
}

// Read jsr.json version
const jsrJsonPath = join(zodPackagePath, "jsr.json");
const jsrJson = JSON.parse(readFileSync(jsrJsonPath, "utf8")) as JsrJson;
const jsrJsonVersion = jsrJson.version;
if (typeof jsrJsonVersion !== "string") {
  throw new Error("jsr.json version is not a string");
}

function resolveSourceExport(subpath: string): string | undefined {
  const exactTarget = packageJson.zshy.exports[subpath];
  if (exactTarget) return exactTarget;

  for (const [pattern, target] of Object.entries(packageJson.zshy.exports)) {
    const wildcardIndex = pattern.indexOf("*");
    if (wildcardIndex === -1) continue;

    const prefix = pattern.slice(0, wildcardIndex);
    const suffix = pattern.slice(wildcardIndex + 1);
    if (subpath.startsWith(prefix) && subpath.endsWith(suffix)) {
      const match = subpath.slice(prefix.length, subpath.length - suffix.length);
      return target.replace("*", match);
    }
  }
}

function validateExportMaps() {
  const sourceExports = packageJson.zshy.exports;
  const npmExports = packageJson.exports;
  const sourceSubpaths = Object.keys(sourceExports).sort();
  const npmSubpaths = Object.keys(npmExports).sort();

  if (JSON.stringify(sourceSubpaths) !== JSON.stringify(npmSubpaths)) {
    throw new Error("package.json exports and zshy.exports must expose the same subpaths");
  }

  for (const [subpath, sourceTarget] of Object.entries(sourceExports)) {
    const npmTarget = npmExports[subpath];
    if (typeof npmTarget === "string") {
      if (npmTarget !== sourceTarget) {
        throw new Error(`Export ${subpath} does not match its zshy source target`);
      }
      continue;
    }

    const outputTarget = sourceTarget.startsWith("./src/")
      ? `./${sourceTarget.slice("./src/".length).replace(/\.ts$/, "")}`
      : sourceTarget;
    const isExtensionlessWildcard = sourceTarget.includes("*") && !sourceTarget.endsWith(".ts");
    const expectedConditions: ExportConditions = {
      "@zod/source": sourceTarget,
      types: isExtensionlessWildcard ? outputTarget : `${outputTarget}.d.cts`,
      import: isExtensionlessWildcard ? outputTarget : `${outputTarget}.js`,
      require: isExtensionlessWildcard ? outputTarget : `${outputTarget}.cjs`,
    };

    if (JSON.stringify(npmTarget) !== JSON.stringify(expectedConditions)) {
      throw new Error(`Export ${subpath} conditions do not match its zshy source target`);
    }
  }

  for (const [subpath, jsrTarget] of Object.entries(jsrJson.exports)) {
    const sourceTarget = resolveSourceExport(subpath);
    if (!sourceTarget || (jsrTarget !== sourceTarget && jsrTarget !== `${sourceTarget}.ts`)) {
      throw new Error(`JSR export ${subpath} does not match a zshy source export`);
    }
  }

  for (const [subpath, sourceTarget] of Object.entries(sourceExports)) {
    if (!subpath.includes("*") && jsrJson.exports[subpath] !== sourceTarget) {
      throw new Error(`JSR is missing source export ${subpath}`);
    }
  }
}

validateExportMaps();

// read tag
const tag = process.env.npm_config_tag || "latest";
if (tag === "latest") {
  // e.g. "beta"
  const xyz = /^\d+\.\d+\.\d+$/;
  if (!xyz.test(packageJsonVersion)) {
    throw new Error("package.json version is not in x.y.z format");
  }
  if (!xyz.test(jsrJsonVersion)) {
    throw new Error("jsr.json version is not in x.y.z format");
  }
}

// Get version from versions.ts
const versionsVersion = `${version.major}.${version.minor}.${version.patch}`;

// Compare  versions
const isPackageJsonValid =
  tag === "latest" ? packageJsonVersion === versionsVersion : packageJsonVersion.startsWith(versionsVersion);
const isJsrJsonValid =
  tag === "latest" ? jsrJsonVersion === versionsVersion : jsrJsonVersion.startsWith(versionsVersion);
if (!isPackageJsonValid || !isJsrJsonValid) {
  console.error(`❌ Version mismatch:`);
  console.error(`   package.json: ${packageJsonVersion}`);
  console.error(`   jsr.json:    ${jsrJsonVersion}`);
  console.error(`   versions.ts:  ${versionsVersion}`);
  console.error(`   tag:          ${tag}`);
  console.error(`   isPackageJsonValid: ${isPackageJsonValid}`);
  console.error(`   isJsrJsonValid: ${isJsrJsonValid}`);
  process.exit(1);
} else {
  if (tag === "latest") {
    console.log(`✅ Versions match: ${packageJsonVersion} === ${versionsVersion}`);
  } else {
    console.log(`✅ Versions match: ${packageJsonVersion} starts with ${versionsVersion}`);
  }
}
