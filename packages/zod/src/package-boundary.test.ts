import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { expect, test } from "vitest";
import { validatePackageBoundary } from "../../../scripts/check-package-boundary.js";

const packagePath = join(fileURLToPath(new URL(".", import.meta.url)), "..");
const packageJson: unknown = JSON.parse(readFileSync(join(packagePath, "package.json"), "utf8"));
const jsrJson: unknown = JSON.parse(readFileSync(join(packagePath, "jsr.json"), "utf8"));
const localeFiles = readdirSync(join(packagePath, "src", "v4", "locales"));

test("npm, build, and JSR exports stay synchronized", () => {
  expect(validatePackageBoundary(packageJson, jsrJson, localeFiles)).toEqual([]);
});

test("missing JSR subpaths are rejected", () => {
  const jsrWithoutMini = JSON.parse(JSON.stringify(jsrJson));
  delete jsrWithoutMini.exports["./mini"];

  expect(validatePackageBoundary(packageJson, jsrWithoutMini, localeFiles)).toContain(
    "JSR export ./mini must target ./src/mini/index.ts"
  );
});
