import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { execa } from "execa";
import { describe, expect, it } from "vitest";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const entrypoints = [
  "zod",
  "zod/mini",
  "zod/locales",
  "zod/v3",
  "zod/v4",
  "zod/v4-mini",
  "zod/v4/mini",
  "zod/v4/core",
  "zod/v4/locales",
];

describe("Are The Types Wrong (attw) tests", () => {
  it("pairs ESM exports with ESM declarations", async () => {
    const zodIndexPath = path.join(__dirname, "node_modules", "zod", "index.js");
    if (!existsSync(zodIndexPath)) {
      return;
    }

    try {
      await execa("pnpm", ["attw", "--version"], {
        cwd: __dirname,
        timeout: 5000,
      });
    } catch {
      console.warn("attw not available, skipping test");
      return;
    }

    const zodPackagePath = path.join(__dirname, "node_modules", "zod");
    const result = await execa("pnpm", ["attw", "--pack", zodPackagePath, "--format", "ascii"], {
      cwd: __dirname,
      reject: false,
    });
    const output = result.stdout + (result.stderr ? `\n${result.stderr}` : "");

    expect(result.exitCode, output).toBe(0);
    expect(output).not.toContain("Masquerading as CJS");
    for (const entrypoint of entrypoints) {
      expect(output).toContain(`"${entrypoint}"`);
    }
  }, 120000);
});
