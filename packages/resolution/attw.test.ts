import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { execa } from "execa";
import { describe, expect, it } from "vitest";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const zodPackagePath = path.join(__dirname, "node_modules", "zod");
const zodIndexPath = path.join(zodPackagePath, "index.js");

describe("Are The Types Wrong (attw) tests", () => {
  it.skipIf(!existsSync(zodIndexPath))(
    "reports no package resolution problems",
    async () => {
      const result = await execa("pnpm", ["attw", "--pack", zodPackagePath, "--format", "ascii"], {
        cwd: __dirname,
        reject: false,
      });
      const output = result.stdout + (result.stderr ? `\n${result.stderr}` : "");

      expect(output).not.toContain("Masquerading as CJS");
      expect(result.exitCode, output).toBe(0);
    },
    120000
  );
});
