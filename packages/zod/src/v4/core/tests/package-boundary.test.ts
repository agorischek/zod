import { readdirSync, readFileSync } from "node:fs";
import { dirname, extname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, test } from "vitest";

type ConditionalExport = {
  "@zod/source": string;
};

type PackageMetadata = {
  exports: Record<string, string | ConditionalExport>;
  zshy: {
    exports: Record<string, string>;
  };
};

type JsrMetadata = {
  exports: Record<string, string>;
};

const packageRoot = dirname(fileURLToPath(new URL("../../../../package.json", import.meta.url)));
const packageMetadata = readJson<PackageMetadata>("package.json");
const jsrMetadata = readJson<JsrMetadata>("jsr.json");

describe("package export boundaries", () => {
  test("npm source conditions and zshy expose the same entry points", () => {
    const sourceExports = Object.fromEntries(
      Object.entries(packageMetadata.exports).map(([specifier, target]) => [
        specifier,
        typeof target === "string" ? target : target["@zod/source"],
      ])
    );

    expect(sourceExports).toEqual(packageMetadata.zshy.exports);
  });

  test("JSR exposes the same source entry points and every locale", () => {
    const expectedExports: Record<string, string> = {};

    for (const [specifier, target] of Object.entries(packageMetadata.zshy.exports)) {
      if (!specifier.endsWith("/*")) {
        expectedExports[specifier] = target;
        continue;
      }

      const sourceDirectory = resolve(packageRoot, target.slice(0, -1));
      for (const fileName of readdirSync(sourceDirectory).filter((name) => extname(name) === ".ts")) {
        const exportName = fileName.slice(0, -extname(fileName).length);
        expectedExports[specifier.slice(0, -1) + exportName] = target.slice(0, -1) + fileName;
      }
    }

    expect(jsrMetadata.exports).toEqual(expectedExports);
  });
});

function readJson<T>(fileName: string): T {
  return JSON.parse(readFileSync(resolve(packageRoot, fileName), "utf8")) as T;
}
