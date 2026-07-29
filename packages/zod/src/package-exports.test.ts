import { readFileSync } from "node:fs";
import { expect, test } from "vitest";

type ConditionalExport = {
  "@zod/source": string;
  types: string;
  import: string;
  require: string;
  default?: string;
};

type PackageJson = {
  exports: Record<string, string | ConditionalExport>;
};

const packageJson = JSON.parse(
  readFileSync(new URL("../package.json", import.meta.url), "utf8")
) as PackageJson;

test("conditional package exports end with an ESM default fallback", () => {
  for (const [subpath, conditions] of Object.entries(packageJson.exports)) {
    if (typeof conditions === "string") continue;

    expect(conditions.default, `${subpath} default target`).toBe(conditions.import);

    const conditionNames = Object.keys(conditions);
    expect(conditionNames[conditionNames.length - 1], `${subpath} final condition`).toBe("default");
  }
});
