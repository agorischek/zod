import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { z } from "../packages/zod/src/index.js";
import { version } from "../packages/zod/src/v4/core/versions.js";

const __dirname = fileURLToPath(new URL(".", import.meta.url));
const versionFileSchema = z.object({ version: z.string() });

function readVersion(path: string): string {
  return versionFileSchema.parse(JSON.parse(readFileSync(path, "utf8"))).version;
}

// Get zod package path
const zodPackagePath = join(__dirname, "..", "packages", "zod");

// Read package.json version
const packageJsonPath = join(zodPackagePath, "package.json");
const packageJsonVersion = readVersion(packageJsonPath);

// Read jsr.json version
const jsrJsonPath = join(zodPackagePath, "jsr.json");
const jsrJsonVersion = readVersion(jsrJsonPath);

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
