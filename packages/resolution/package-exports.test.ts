import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

type ConditionalExport = {
  "@zod/source": string;
  types: string;
  import: string;
  require: string;
};

type ZodPackageJson = {
  zshy: { exports: Record<string, string> };
  exports: Record<string, string | ConditionalExport>;
};

type JsrJson = {
  exports: Record<string, string>;
};

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const zodRoot = path.join(__dirname, "..", "zod");
const packageJson: ZodPackageJson = JSON.parse(readFileSync(path.join(zodRoot, "package.json"), "utf8"));
const jsrJson: JsrJson = JSON.parse(readFileSync(path.join(zodRoot, "jsr.json"), "utf8"));

describe("Zod package exports", () => {
  it("keeps npm conditions aligned with zshy source exports", () => {
    for (const [subpath, sourceTarget] of Object.entries(packageJson.zshy.exports)) {
      const npmExport = packageJson.exports[subpath];
      expect(existsSync(path.join(zodRoot, sourceTarget.replace(/\/\*$/, "")))).toBe(true);

      if (subpath === "./package.json") {
        expect(npmExport).toBe(sourceTarget);
        continue;
      }

      expect(npmExport).toBeTypeOf("object");
      expect(npmExport).toHaveProperty("@zod/source", sourceTarget);

      const outputTarget = sourceTarget.replace(/^\.\/src/, ".").replace(/\.ts$/, "");
      const isWildcard = outputTarget.endsWith("*");
      expect(npmExport).toEqual({
        "@zod/source": sourceTarget,
        types: isWildcard ? outputTarget : `${outputTarget}.d.cts`,
        import: isWildcard ? outputTarget : `${outputTarget}.js`,
        require: isWildcard ? outputTarget : `${outputTarget}.cjs`,
      });
    }
  });

  it("keeps JSR exports aligned with source entry points and locale files", () => {
    const sharedExports = Object.fromEntries(
      Object.entries(packageJson.zshy.exports).filter(([subpath]) => subpath !== "./v4/locales/*")
    );
    const localeExports = Object.fromEntries(
      readdirSync(path.join(zodRoot, "src", "v4", "locales"))
        .filter((filename) => filename.endsWith(".ts"))
        .map((filename) => {
          const name = filename.slice(0, -3);
          return [`./v4/locales/${name}`, `./src/v4/locales/${filename}`];
        })
    );

    expect(jsrJson.exports).toEqual({
      ...sharedExports,
      ...localeExports,
    });
  });
});
