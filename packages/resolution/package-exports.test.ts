import { readFile } from "node:fs/promises";
import { describe, expect, it } from "vitest";

type ConditionalExport = Record<"@zod/source" | "types" | "import" | "require", string>;
type NpmExport = string | ConditionalExport;

interface PackageManifest {
  exports: Record<string, NpmExport>;
  zshy: {
    exports: Record<string, string>;
  };
}

interface JsrManifest {
  exports: Record<string, string>;
}

async function readJson<T>(url: URL): Promise<T> {
  return JSON.parse(await readFile(url, "utf8")) as T;
}

function resolveExport(exports: Record<string, string>, subpath: string): string | undefined {
  const exactMatch = exports[subpath];
  if (exactMatch) return exactMatch;

  for (const [pattern, target] of Object.entries(exports)) {
    if (!pattern.endsWith("*") || !target.endsWith("*")) continue;

    const prefix = pattern.slice(0, -1);
    if (subpath.startsWith(prefix)) {
      return `${target.slice(0, -1)}${subpath.slice(prefix.length)}`;
    }
  }

  return undefined;
}

describe("Zod package exports", () => {
  it("keeps npm, zshy, and JSR source exports aligned", async () => {
    const [packageJson, jsrJson] = await Promise.all([
      readJson<PackageManifest>(new URL("../zod/package.json", import.meta.url)),
      readJson<JsrManifest>(new URL("../zod/jsr.json", import.meta.url)),
    ]);

    expect(Object.keys(packageJson.exports)).toEqual(Object.keys(packageJson.zshy.exports));

    for (const [subpath, target] of Object.entries(packageJson.exports)) {
      const sourceTarget = typeof target === "string" ? target : target["@zod/source"];
      expect(sourceTarget, `${subpath} must match the zshy source export`).toBe(packageJson.zshy.exports[subpath]);
    }

    for (const [subpath, target] of Object.entries(jsrJson.exports)) {
      expect(resolveExport(packageJson.zshy.exports, subpath), `${subpath} must match the JSR source export`).toBe(
        target
      );
    }

    for (const [subpath, target] of Object.entries(packageJson.zshy.exports)) {
      if (subpath.includes("*")) continue;
      expect(jsrJson.exports[subpath], `${subpath} must be exported by JSR`).toBe(target);
    }
  });
});
