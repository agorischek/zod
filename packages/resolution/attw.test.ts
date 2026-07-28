import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { execa } from "execa";
import { describe, expect, it } from "vitest";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

type RuntimeTarget = {
  types: string;
  default: string;
};

type ConditionalExport = {
  "@zod/source": string;
  import: RuntimeTarget;
  require: RuntimeTarget;
};

const zodPackageJson = JSON.parse(
  readFileSync(path.resolve(__dirname, "../zod/package.json"), "utf8")
) as {
  exports: Record<string, string | ConditionalExport>;
};

describe("zod package exports", () => {
  it("pairs each fixed runtime export with its matching declaration format", () => {
    const fixedExports = Object.entries(zodPackageJson.exports).filter(
      (entry): entry is [string, ConditionalExport] => typeof entry[1] === "object" && !entry[0].includes("*")
    );

    expect(fixedExports.length).toBeGreaterThan(0);

    for (const [subpath, target] of fixedExports) {
      expect(target.import.types, `${subpath} import types`).toMatch(/\.d\.ts$/);
      expect(target.import.default, `${subpath} import runtime`).toMatch(/\.js$/);
      expect(target.require.types, `${subpath} require types`).toMatch(/\.d\.cts$/);
      expect(target.require.default, `${subpath} require runtime`).toMatch(/\.cjs$/);
    }
  });
});

describe("Are The Types Wrong (attw) tests", () => {
  it("publishes compatible ESM and CommonJS types", async () => {
    const zodIndexPath = path.join(__dirname, "node_modules", "zod", "index.js");
    if (!existsSync(zodIndexPath)) {
      return;
    }

    try {
      await execa("pnpm", ["attw", "--version"], {
        cwd: __dirname,
        timeout: 5000,
      });
    } catch (error) {
      console.warn("attw not available, skipping test", error);
      return;
    }

    const zodPackagePath = path.join(__dirname, "node_modules", "zod");
    const result = await execa("pnpm", ["attw", "--pack", zodPackagePath, "--format", "ascii"], {
      cwd: __dirname,
      reject: false,
    });

    expect(result.exitCode).toBe(0);
    expect(`${result.stdout}\n${result.stderr}`).not.toContain("Masquerading as CJS");
  }, 120000);
});
