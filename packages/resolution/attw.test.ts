import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { execa } from "execa";
import { describe, expect, it } from "vitest";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

type ExportConditions = Record<string, unknown>;

function isExportConditions(target: unknown): target is ExportConditions {
  return typeof target === "object" && target !== null;
}

describe("Are The Types Wrong (attw) tests", () => {
  it("pairs ESM and CommonJS exports with matching declaration formats", () => {
    const packageJsonPath = path.join(__dirname, "..", "zod", "package.json");
    const packageJson = JSON.parse(readFileSync(packageJsonPath, "utf8")) as {
      exports: Record<string, unknown>;
    };

    for (const [subpath, target] of Object.entries(packageJson.exports)) {
      if (subpath.includes("*") || !isExportConditions(target) || !("import" in target) || !("require" in target)) {
        continue;
      }

      const importTarget = target.import;
      const requireTarget = target.require;
      expect(isExportConditions(importTarget), `${subpath} import target`).toBe(true);
      expect(isExportConditions(requireTarget), `${subpath} require target`).toBe(true);
      if (!isExportConditions(importTarget) || !isExportConditions(requireTarget)) continue;

      expect(importTarget.types, `${subpath} import types`).toMatch(/\.d\.ts$/);
      expect(importTarget.default, `${subpath} import runtime`).toMatch(/\.js$/);
      expect(requireTarget.types, `${subpath} require types`).toMatch(/\.d\.cts$/);
      expect(requireTarget.default, `${subpath} require runtime`).toMatch(/\.cjs$/);
    }
  });

  it("should run attw --pack node_modules/zod and check output", async () => {
    // check if node_modules/zod/index.js exists
    const zodIndexPath = path.join(__dirname, "node_modules", "zod", "index.js");
    if (!existsSync(zodIndexPath)) {
      // Zod has not been build
      return;
    }

    // Check if attw is available before running the test
    try {
      await execa("pnpm", ["attw", "--version"], {
        cwd: __dirname,
        timeout: 5000,
      });
    } catch (_: any) {
      console.warn("attw not available, skipping test");
      return;
    }

    const zodPackagePath = path.join(__dirname, "node_modules", "zod");
    const result = await execa("pnpm", ["attw", "--pack", zodPackagePath, "--format", "ascii"], {
      cwd: __dirname,
      reject: false, // Don't throw on non-zero exit codes
    });

    const output = result.stdout + (result.stderr ? "\n" + result.stderr : "");
    expect(result.exitCode, output).toBe(0);
    expect(output).not.toContain("Masquerading as CJS");
  }, 120000); // 30 second timeout for the command
});
