import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import * as z from "zod";

const conditionalExportSchema = z.object({
  "@zod/source": z.string(),
  types: z.string(),
  import: z.string(),
  require: z.string(),
});

const packageJsonSchema = z.object({
  zshy: z.object({
    conditions: z.object({ "@zod/source": z.literal("src") }),
    exports: z.record(z.string(), z.string()),
  }),
  exports: z.record(z.string(), z.union([z.string(), conditionalExportSchema])),
});

const packageJson = packageJsonSchema.parse(
  JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"))
);

test("published exports stay aligned with zshy build inputs", () => {
  expect(Object.keys(packageJson.exports)).toEqual(Object.keys(packageJson.zshy.exports));

  for (const [subpath, sourceTarget] of Object.entries(packageJson.zshy.exports)) {
    const publishedTarget = packageJson.exports[subpath];
    expect(publishedTarget, subpath).toBeDefined();

    if (typeof publishedTarget === "string") {
      expect(publishedTarget, subpath).toBe(sourceTarget);
      continue;
    }

    expect(publishedTarget["@zod/source"], subpath).toBe(sourceTarget);

    const outputStems = [
      publishedTarget.types.replace(/\.d\.cts$/, ""),
      publishedTarget.import.replace(/\.js$/, ""),
      publishedTarget.require.replace(/\.cjs$/, ""),
    ];
    expect(new Set(outputStems), subpath).toEqual(new Set([outputStems[0]]));
  }
});
