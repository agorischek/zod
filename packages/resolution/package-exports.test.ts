import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

type ConditionalExport = {
  "@zod/source": string;
  import: {
    types: string;
    default: string;
  };
  require: {
    types: string;
    default: string;
  };
};

type PackageManifest = {
  exports: Record<string, string | ConditionalExport>;
};

const manifestUrl = new URL("../zod/package.json", import.meta.url);
const manifest = JSON.parse(readFileSync(manifestUrl, "utf8")) as PackageManifest;

function targetBase(target: string, suffix: string): string {
  expect(target.endsWith(suffix)).toBe(true);
  return target.slice(0, -suffix.length);
}

describe("zod package exports", () => {
  it("pairs ESM and CommonJS runtimes with matching declarations", () => {
    const runtimeExports = Object.entries(manifest.exports).filter(
      ([subpath]) => subpath !== "./package.json" && !subpath.includes("*")
    );

    expect(runtimeExports.length).toBeGreaterThan(0);

    for (const [subpath, entry] of runtimeExports) {
      if (typeof entry === "string") {
        throw new Error(`Expected ${subpath} to use conditional exports`);
      }

      const importBase = targetBase(entry.import.default, ".js");
      const requireBase = targetBase(entry.require.default, ".cjs");

      expect(targetBase(entry.import.types, ".d.ts")).toBe(importBase);
      expect(targetBase(entry.require.types, ".d.cts")).toBe(requireBase);
      expect(importBase).toBe(requireBase);
      expect(entry["@zod/source"].endsWith(".ts")).toBe(true);
    }
  });
});
