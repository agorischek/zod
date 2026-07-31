import { existsSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import jsrJson from "../zod/jsr.json";
import packageJson from "../zod/package.json";

const packageDirectory = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../zod");
const localeDirectory = path.join(packageDirectory, "src/v4/locales");

const npmSourceExports = Object.fromEntries(
  Object.entries(packageJson.exports).map(([subpath, target]) => [
    subpath,
    typeof target === "string" ? target : target["@zod/source"],
  ])
);

describe("Zod package exports", () => {
  it("keeps npm, zshy, and JSR source entrypoints aligned", () => {
    expect(Object.keys(packageJson.exports)).toEqual(Object.keys(packageJson.zshy.exports));
    expect(npmSourceExports).toEqual(packageJson.zshy.exports);

    const stableSourceExports = Object.fromEntries(
      Object.entries(packageJson.zshy.exports).filter(([subpath]) => !subpath.includes("*"))
    );
    const jsrStableExports = Object.fromEntries(
      Object.entries(jsrJson.exports).filter(([subpath]) => subpath in stableSourceExports)
    );

    expect(jsrStableExports).toEqual(stableSourceExports);
    for (const target of Object.values(stableSourceExports)) {
      expect(existsSync(path.resolve(packageDirectory, target))).toBe(true);
    }
  });

  it("exports every locale module through JSR", () => {
    const expectedLocaleExports = Object.fromEntries(
      readdirSync(localeDirectory, { withFileTypes: true })
        .filter((entry) => entry.isFile() && entry.name.endsWith(".ts"))
        .map((entry) => {
          const locale = entry.name.slice(0, -3);
          return [`./v4/locales/${locale}`, `./src/v4/locales/${entry.name}`];
        })
    );
    const jsrLocaleExports = Object.fromEntries(
      Object.entries(jsrJson.exports).filter(([subpath]) => subpath.startsWith("./v4/locales/"))
    );

    expect(jsrLocaleExports).toEqual(expectedLocaleExports);
  });
});
