import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

type ConditionalExport = Record<string, string>;
type PackageManifest = {
  exports: Record<string, string | ConditionalExport>;
  zshy: {
    exports: Record<string, string>;
  };
};
type JsrManifest = {
  exports: Record<string, string>;
};

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const zodRoot = path.resolve(__dirname, "../zod");

async function readJson<T>(filePath: string): Promise<T> {
  return JSON.parse(await readFile(filePath, "utf8")) as T;
}

describe("zod package exports", () => {
  it("keeps npm source-condition and zshy entry points aligned", async () => {
    const packageManifest = await readJson<PackageManifest>(path.join(zodRoot, "package.json"));
    const npmSourceExports = Object.fromEntries(
      Object.entries(packageManifest.exports).map(([specifier, target]) => [
        specifier,
        typeof target === "string" ? target : target["@zod/source"],
      ])
    );

    expect(npmSourceExports).toEqual(packageManifest.zshy.exports);
  });

  it("publishes every source entry point through JSR", async () => {
    const [packageManifest, jsrManifest, localeFiles] = await Promise.all([
      readJson<PackageManifest>(path.join(zodRoot, "package.json")),
      readJson<JsrManifest>(path.join(zodRoot, "jsr.json")),
      readdir(path.join(zodRoot, "src/v4/locales")),
    ]);

    const expectedJsrExports = {
      ...Object.fromEntries(
        Object.entries(packageManifest.zshy.exports).filter(([specifier]) => specifier !== "./v4/locales/*")
      ),
      ...Object.fromEntries(
        localeFiles
          .filter((fileName) => fileName.endsWith(".ts"))
          .map((fileName) => {
            const locale = fileName.slice(0, -3);
            return [`./v4/locales/${locale}`, `./src/v4/locales/${fileName}`];
          })
      ),
    };

    expect(jsrManifest.exports).toEqual(expectedJsrExports);
  });
});
