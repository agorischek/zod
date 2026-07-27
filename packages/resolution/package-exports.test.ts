import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

interface ConditionalExport {
  "@zod/source": string;
  types: string;
  import: string;
  require: string;
  default: string;
}

interface PackageManifest {
  exports: Record<string, string | ConditionalExport>;
}

const manifest = JSON.parse(
  readFileSync(new URL("../zod/package.json", import.meta.url), "utf8")
) as PackageManifest;
const runtimeExports = Object.entries(manifest.exports).filter(
  (entry): entry is [string, ConditionalExport] => typeof entry[1] !== "string"
);

describe("zod package exports", () => {
  it.each(runtimeExports)(
    "provides an ordered default fallback for %s",
    (_subpath: string, conditions: ConditionalExport) => {
      expect(Object.keys(conditions)).toEqual(["@zod/source", "types", "import", "require", "default"]);
      expect(conditions.default).toBe(conditions.import);
    }
  );
});
