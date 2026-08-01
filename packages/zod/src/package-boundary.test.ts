import { expect, test } from "vitest";
import jsrJson from "../jsr.json" with { type: "json" };
import packageJson from "../package.json" with { type: "json" };

const sourceExports = packageJson.zshy.exports;

test("npm source exports match the build entrypoints", () => {
  const npmSourceExports = Object.fromEntries(
    Object.entries(packageJson.exports).map(([subpath, target]) => [
      subpath,
      typeof target === "string" ? target : target["@zod/source"],
    ])
  );

  expect(npmSourceExports).toEqual(sourceExports);
});

test("JSR exports match the build entrypoints", () => {
  const localeSubpathPattern = "./v4/locales/*";
  const localeTargetPattern = sourceExports[localeSubpathPattern];
  const localeSubpathPrefix = localeSubpathPattern.slice(0, -1);
  const localeTargetPrefix = localeTargetPattern.slice(0, -1);

  for (const [subpath, target] of Object.entries(sourceExports)) {
    if (subpath !== localeSubpathPattern) {
      expect(Object.entries(jsrJson.exports)).toContainEqual([subpath, target]);
    }
  }

  for (const [subpath, target] of Object.entries(jsrJson.exports)) {
    if (Object.prototype.hasOwnProperty.call(sourceExports, subpath)) {
      continue;
    }

    expect(subpath.startsWith(localeSubpathPrefix)).toBe(true);
    expect(target).toBe(`${localeTargetPrefix}${subpath.slice(localeSubpathPrefix.length)}`);
  }
});
