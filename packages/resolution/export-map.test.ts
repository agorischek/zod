import { readdirSync } from "node:fs";
import { basename } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import jsrManifest from "../zod/jsr.json";
import packageManifest from "../zod/package.json";

const npmExports: Record<string, string | Record<string, string>> = packageManifest.exports;
const sourceExports: Record<string, string> = packageManifest.zshy.exports;
const jsrExports: Record<string, string> = jsrManifest.exports;

function builtTargets(sourceTarget: string): Record<string, string> {
  const outputTarget = sourceTarget.replace("./src/", "./");
  if (outputTarget.endsWith("/*")) {
    return {
      types: outputTarget,
      import: outputTarget,
      require: outputTarget,
    };
  }

  const outputBase = outputTarget.slice(0, -".ts".length);
  return {
    types: `${outputBase}.d.cts`,
    import: `${outputBase}.js`,
    require: `${outputBase}.cjs`,
  };
}

describe("Zod package export maps", () => {
  it("keeps npm build targets aligned with zshy source entry points", () => {
    expect(Object.keys(npmExports)).toEqual(Object.keys(sourceExports));

    for (const [subpath, sourceTarget] of Object.entries(sourceExports)) {
      const npmTarget = npmExports[subpath];
      if (subpath === "./package.json") {
        expect(npmTarget).toBe(sourceTarget);
        continue;
      }

      expect(npmTarget).toEqual({
        "@zod/source": sourceTarget,
        ...builtTargets(sourceTarget),
      });
    }
  });

  it("keeps JSR entry points aligned with source entry points", () => {
    for (const [subpath, sourceTarget] of Object.entries(sourceExports)) {
      if (!subpath.includes("*")) {
        expect(jsrExports[subpath]).toBe(sourceTarget);
      }
    }

    const localesDirectory = fileURLToPath(new URL("../zod/src/v4/locales/", import.meta.url));
    const expectedLocaleExports = Object.fromEntries(
      readdirSync(localesDirectory, { withFileTypes: true })
        .filter((entry) => entry.isFile() && entry.name.endsWith(".ts"))
        .map((entry) => [
          `./v4/locales/${basename(entry.name, ".ts")}`,
          `./src/v4/locales/${entry.name}`,
        ])
    );
    const jsrLocaleExports = Object.fromEntries(
      Object.entries(jsrExports).filter(([subpath]) => subpath.startsWith("./v4/locales/"))
    );

    expect(jsrLocaleExports).toEqual(expectedLocaleExports);
  });
});
