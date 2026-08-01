import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { execa } from "execa";
import { describe, expect, it } from "vitest";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const entryPoints = [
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
  it("matches declarations to each JavaScript module format", async () => {
    const zodPackagePath = path.join(__dirname, "node_modules", "zod");
    if (!existsSync(path.join(zodPackagePath, "index.js"))) return;

    const result = await execa("pnpm", ["attw", "--pack", zodPackagePath, "--format", "ascii"], {
      cwd: __dirname,
      reject: false,
    });
    const output = `${result.stdout}\n${result.stderr}`;

    expect(result.exitCode, output).toBe(0);
    expect(output).not.toContain("Masquerading as CJS");
    for (const entryPoint of entryPoints) {
      expect(output).toContain(`"${entryPoint}"`);
    }
  }, 120000);
});
