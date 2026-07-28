import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

interface ConditionalExport {
  "@zod/source": string;
  types: string;
  import: string;
  require: string;
}

interface NpmManifest {
  version: string;
  license: string;
  zshy: { exports: Record<string, string> };
  exports: Record<string, string | ConditionalExport>;
}

interface JsrManifest {
  version: string;
  license: string;
  exports: Record<string, string>;
}

function readManifest<T>(relativePath: string): T {
  return JSON.parse(readFileSync(new URL(relativePath, import.meta.url), "utf8")) as T;
}

const npmManifest = readManifest<NpmManifest>("../zod/package.json");
const jsrManifest = readManifest<JsrManifest>("../zod/jsr.json");

describe("zod package boundaries", () => {
  it("keeps release metadata aligned across registries", () => {
    expect(jsrManifest.version).toBe(npmManifest.version);
    expect(jsrManifest.license).toBe(npmManifest.license);
  });

  it("keeps public source exports aligned across npm, zshy, and JSR", () => {
    expect(Object.keys(npmManifest.zshy.exports)).toEqual(Object.keys(npmManifest.exports));

    for (const [subpath, npmTarget] of Object.entries(npmManifest.exports)) {
      const sourceTarget = typeof npmTarget === "string" ? npmTarget : npmTarget["@zod/source"];
      expect(npmManifest.zshy.exports[subpath]).toBe(sourceTarget);

      if (!subpath.includes("*")) {
        expect(jsrManifest.exports[subpath]).toBe(sourceTarget);
      }
    }
  });

  it("does not expose missing files from JSR", () => {
    for (const target of Object.values(jsrManifest.exports)) {
      expect(existsSync(fileURLToPath(new URL(`../zod/${target}`, import.meta.url))), target).toBe(true);
    }
  });
});
