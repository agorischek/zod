import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { execa } from "execa";
import { describe, expect, it } from "vitest";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

describe("Are The Types Wrong (attw) tests", () => {
  it("publishes matching JavaScript and declaration module formats", async () => {
    const zodPackagePath = path.join(__dirname, "node_modules", "zod");
    if (!existsSync(path.join(zodPackagePath, "index.js"))) {
      return;
    }

    const attwVersion = await execa("pnpm", ["attw", "--version"], {
      cwd: __dirname,
      reject: false,
      timeout: 5000,
    });
    if (attwVersion.exitCode !== 0) {
      console.warn("attw not available, skipping test");
      return;
    }

    const result = await execa("pnpm", ["attw", "--pack", zodPackagePath, "--format", "ascii"], {
      cwd: __dirname,
      reject: false,
    });
    const output = result.stdout + (result.stderr ? `\n${result.stderr}` : "");

    expect(result.exitCode, output).toBe(0);
  }, 120000);
});
