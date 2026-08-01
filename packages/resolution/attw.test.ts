import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { execa } from "execa";
import { describe, expect, it } from "vitest";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const publicEntries = [
  "zod",
  "zod/mini",
  "zod/locales",
  "zod/v3",
  "zod/v4",
  "zod/v4-mini",
  "zod/v4/mini",
  "zod/v4/core",
  "zod/v4/locales",
] as const;

describe("Are The Types Wrong (attw) tests", () => {
  it("resolves matching JavaScript and declaration module kinds", async () => {
    const zodPackagePath = path.join(__dirname, "node_modules", "zod");
    if (!existsSync(path.join(zodPackagePath, "index.js"))) return;

    const result = await execa("pnpm", ["attw", "--pack", zodPackagePath, "--format", "ascii"], {
      cwd: __dirname,
      reject: false,
    });
    const output = `${result.stdout}${result.stderr ? `\n${result.stderr}` : ""}`;

    expect(result.exitCode).toBe(0);
    expect(output).not.toContain("Masquerading as CJS");
    for (const entry of publicEntries) {
      expect(output).toContain(`"${entry}"`);
    }
  }, 120000);
});
