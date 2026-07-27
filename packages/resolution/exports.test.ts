import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

type ConditionalExport = Record<string, string>;

interface ZodPackageManifest {
  exports: Record<string, string | ConditionalExport>;
  zshy: {
    exports: Record<string, string>;
  };
}

const manifest = JSON.parse(
  readFileSync(new URL("../zod/package.json", import.meta.url), "utf8")
) as ZodPackageManifest;

describe("Zod locale exports", () => {
  it("keeps unversioned per-locale imports aligned with the v4 boundary", () => {
    expect(manifest.zshy.exports["./locales/*"]).toBe(manifest.zshy.exports["./v4/locales/*"]);
    expect(manifest.exports["./locales/*"]).toEqual(manifest.exports["./v4/locales/*"]);
  });
});
