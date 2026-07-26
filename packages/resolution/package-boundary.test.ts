import { describe, expect, it } from "vitest";
import packageJson from "../zod/package.json";

type PublishedExport = string | Record<string, string>;

const sourceExports: Record<string, string> = packageJson.zshy.exports;
const publishedExports: Record<string, PublishedExport> = packageJson.exports;

function builtTarget(sourceTarget: string, extension: string): string {
  return sourceTarget.replace(/^\.\/src/, ".").replace(/\.ts$/, extension);
}

describe("Zod package exports", () => {
  it("keeps source and published subpaths synchronized", () => {
    expect(Object.keys(publishedExports)).toEqual(Object.keys(sourceExports));

    for (const [subpath, sourceTarget] of Object.entries(sourceExports)) {
      if (subpath === "./package.json") {
        expect(publishedExports[subpath]).toBe(sourceTarget);
        continue;
      }

      expect(publishedExports[subpath]).toEqual({
        "@zod/source": sourceTarget,
        types: builtTarget(sourceTarget, ".d.cts"),
        import: builtTarget(sourceTarget, ".js"),
        require: builtTarget(sourceTarget, ".cjs"),
      });
    }
  });
});
