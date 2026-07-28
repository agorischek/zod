import { expect, test } from "vitest";
import jsrJson from "../../jsr.json" with { type: "json" };
import packageJson from "../../package.json" with { type: "json" };

type ConditionalExport = {
  "@zod/source": string;
  types: string;
  import: string;
  require: string;
  default: string;
};

function isConditionalExport(value: unknown): value is ConditionalExport {
  if (typeof value !== "object" || value === null) return false;

  const conditions = Object.keys(value);
  return conditions.join(",") === "@zod/source,types,import,require,default";
}

function findExport(exports: object, subpath: string): unknown {
  return Object.entries(exports).find(([candidate]) => candidate === subpath)?.[1];
}

test("npm conditional exports provide an ESM default fallback", () => {
  for (const [subpath, target] of Object.entries(packageJson.exports)) {
    if (typeof target !== "object") continue;

    expect(isConditionalExport(target), `${subpath} export conditions`).toBe(true);
    if (!isConditionalExport(target)) continue;

    expect(target.default, `${subpath} default export`).toBe(target.import);
  }
});

test("source entry points stay aligned across package manifests", () => {
  for (const [subpath, sourceTarget] of Object.entries(packageJson.zshy.exports)) {
    const npmTarget = findExport(packageJson.exports, subpath);

    if (isConditionalExport(npmTarget)) {
      expect(npmTarget["@zod/source"], `${subpath} npm source export`).toBe(sourceTarget);
    } else {
      expect(npmTarget, `${subpath} npm export`).toBe(sourceTarget);
    }

    if (!subpath.includes("*")) {
      expect(findExport(jsrJson.exports, subpath), `${subpath} JSR export`).toBe(sourceTarget);
    }
  }
});
