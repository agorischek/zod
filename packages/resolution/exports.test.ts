import { existsSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

type ConditionalExport = Record<string, string>;
type PackageManifest = {
  exports: Record<string, string | ConditionalExport>;
  zshy: { exports: Record<string, string> };
};
type JsrManifest = { exports: Record<string, string> };

const resolutionRoot = fileURLToPath(new URL(".", import.meta.url));
const zodRoot = path.resolve(resolutionRoot, "../zod");
const packageJson = JSON.parse(readFileSync(path.join(zodRoot, "package.json"), "utf8")) as PackageManifest;
const jsrJson = JSON.parse(readFileSync(path.join(zodRoot, "jsr.json"), "utf8")) as JsrManifest;

function sourceExports() {
  return Object.fromEntries(
    Object.entries(packageJson.exports).map(([subpath, target]) => [
      subpath,
      typeof target === "string" ? target : target["@zod/source"],
    ])
  );
}

describe("zod package exports", () => {
  it("keeps npm source conditions and zshy entry points aligned", () => {
    expect(packageJson.zshy.exports).toEqual(sourceExports());

    for (const target of Object.values(packageJson.zshy.exports)) {
      if (!target.includes("*")) {
        expect(existsSync(path.resolve(zodRoot, target))).toBe(true);
      }
    }
  });

  it("keeps JSR exports aligned with the source-backed npm boundary", () => {
    const localeRoot = path.join(zodRoot, "src/v4/locales");
    const localeExports = Object.fromEntries(
      readdirSync(localeRoot)
        .filter((filename) => filename.endsWith(".ts"))
        .map((filename) => [
          `./v4/locales/${filename.slice(0, -3)}`,
          `./src/v4/locales/${filename}`,
        ])
    );
    const expectedExports = {
      ...packageJson.zshy.exports,
      ...localeExports,
    };
    delete expectedExports["./v4/locales/*"];

    expect(jsrJson.exports).toEqual(expectedExports);
  });
});
