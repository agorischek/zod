import { existsSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { execa } from "execa";
import { describe, expect, it } from "vitest";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const zodPackageRoot = path.join(__dirname, "../zod");

type ConditionalExport = {
  "@zod/source": string;
  types: string;
  import: string;
  require: string;
};

type PackageManifest = {
  zshy: { exports: Record<string, string> };
  exports: Record<string, string | ConditionalExport>;
};

type JsrManifest = {
  exports: Record<string, string>;
};

function readJson<T>(filename: string): T {
  return JSON.parse(readFileSync(path.join(zodPackageRoot, filename), "utf8")) as T;
}

describe("Zod package boundary", () => {
  const packageJson = readJson<PackageManifest>("package.json");
  const jsrJson = readJson<JsrManifest>("jsr.json");

  it("keeps npm source conditions aligned with zshy entrypoints", () => {
    const npmSourceExports = Object.fromEntries(
      Object.entries(packageJson.exports).map(([subpath, target]) => [
        subpath,
        typeof target === "string" ? target : target["@zod/source"],
      ])
    );

    expect(npmSourceExports).toEqual(packageJson.zshy.exports);
  });

  it("keeps JSR entrypoints aligned and exports every locale", () => {
    const fixedExports = Object.fromEntries(
      Object.entries(packageJson.zshy.exports).filter(([subpath]) => subpath !== "./v4/locales/*")
    );
    const localeExports = Object.fromEntries(
      readdirSync(path.join(zodPackageRoot, "src/v4/locales"), { withFileTypes: true })
        .filter((entry) => entry.isFile() && entry.name.endsWith(".ts"))
        .map((entry) => {
          const locale = entry.name.slice(0, -3);
          return [`./v4/locales/${locale}`, `./src/v4/locales/${entry.name}`];
        })
    );

    expect(jsrJson.exports).toEqual({ ...fixedExports, ...localeExports });
  });
});

describe("Are The Types Wrong (attw) tests", () => {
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

    // Combine stdout and stderr for comprehensive output
    const output = result.stdout + (result.stderr ? "\n" + result.stderr : "");
    // remove first line
    const outputWithoutFirstLine = output.split("\n").slice(2).join("\n").trim();
    expect(outputWithoutFirstLine).toMatchInlineSnapshot(`
      "🎭 Import resolved to a CommonJS type declaration file, but an ESM JavaScript file. https://github.com/arethetypeswrong/arethetypeswrong.github.io/blob/main/docs/problems/FalseCJS.md


      "zod/package.json"

      node10: 🟢 (JSON)
      node16 (from CJS): 🟢 (JSON)
      node16 (from ESM): 🟢 (JSON)
      bundler: 🟢 (JSON)

      ***********************************

      "zod"

      node10: 🟢 
      node16 (from CJS): 🟢 (CJS)
      node16 (from ESM): 🎭 Masquerading as CJS
      bundler: 🟢 

      ***********************************

      "zod/mini"

      node10: 🟢 
      node16 (from CJS): 🟢 (CJS)
      node16 (from ESM): 🎭 Masquerading as CJS
      bundler: 🟢 

      ***********************************

      "zod/locales"

      node10: 🟢 
      node16 (from CJS): 🟢 (CJS)
      node16 (from ESM): 🎭 Masquerading as CJS
      bundler: 🟢 

      ***********************************

      "zod/v3"

      node10: 🟢 
      node16 (from CJS): 🟢 (CJS)
      node16 (from ESM): 🎭 Masquerading as CJS
      bundler: 🟢 

      ***********************************

      "zod/v4"

      node10: 🟢 
      node16 (from CJS): 🟢 (CJS)
      node16 (from ESM): 🎭 Masquerading as CJS
      bundler: 🟢 

      ***********************************

      "zod/v4-mini"

      node10: 🟢 
      node16 (from CJS): 🟢 (CJS)
      node16 (from ESM): 🎭 Masquerading as CJS
      bundler: 🟢 

      ***********************************

      "zod/v4/mini"

      node10: 🟢 
      node16 (from CJS): 🟢 (CJS)
      node16 (from ESM): 🎭 Masquerading as CJS
      bundler: 🟢 

      ***********************************

      "zod/v4/core"

      node10: 🟢 
      node16 (from CJS): 🟢 (CJS)
      node16 (from ESM): 🎭 Masquerading as CJS
      bundler: 🟢 

      ***********************************

      "zod/v4/locales"

      node10: 🟢 
      node16 (from CJS): 🟢 (CJS)
      node16 (from ESM): 🎭 Masquerading as CJS
      bundler: 🟢 

      ***********************************

      "zod/v4/locales/*"

      node10: (wildcard)
      node16 (from CJS): (wildcard)
      node16 (from ESM): (wildcard)
      bundler: (wildcard)

      ***********************************"
    `);
  }, 120000); // 30 second timeout for the command
});
