import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

type ConditionalExport = {
  "@zod/source": string;
};

type PackageManifest = {
  exports: Record<string, string | ConditionalExport>;
  zshy: {
    exports: Record<string, string>;
  };
};

type JsrManifest = {
  exports: Record<string, string>;
};

function readJson<T>(file: string): T {
  return JSON.parse(readFileSync(file, "utf8")) as T;
}

const zodRoot = path.resolve(import.meta.dirname, "../zod");
const packageManifest = readJson<PackageManifest>(path.join(zodRoot, "package.json"));
const jsrManifest = readJson<JsrManifest>(path.join(zodRoot, "jsr.json"));

const sourceExports = Object.fromEntries(
  Object.entries(packageManifest.exports).map(([subpath, target]) => [
    subpath,
    typeof target === "string" ? target : target["@zod/source"],
  ])
);

describe("Zod package boundary", () => {
  it("keeps npm source-condition and zshy exports aligned", () => {
    expect(packageManifest.zshy.exports).toEqual(sourceExports);
  });

  it("keeps stable source exports aligned with JSR", () => {
    for (const [subpath, target] of Object.entries(sourceExports)) {
      if (!subpath.includes("*")) {
        expect(jsrManifest.exports[subpath], subpath).toBe(target);
      }
    }
  });
});
