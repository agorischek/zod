import { describe, expect, it } from "vitest";
import packageJson from "../package.json";

const EXPORT_CONDITIONS = ["@zod/source", "types", "import", "require"] as const;

function artifactTarget(sourceTarget: string, extension: string): string {
  const packageTarget = sourceTarget.replace(/^\.\/src(?=\/)/, ".");
  return packageTarget.endsWith(".ts") ? `${packageTarget.slice(0, -3)}${extension}` : packageTarget;
}

describe("package exports", () => {
  it("keeps zshy source exports aligned with published artifacts", () => {
    const expectedExports = Object.fromEntries(
      Object.entries(packageJson.zshy.exports).map(([subpath, sourceTarget]) => [
        subpath,
        subpath === "./package.json"
          ? sourceTarget
          : {
              [EXPORT_CONDITIONS[0]]: sourceTarget,
              [EXPORT_CONDITIONS[1]]: artifactTarget(sourceTarget, ".d.cts"),
              [EXPORT_CONDITIONS[2]]: artifactTarget(sourceTarget, ".js"),
              [EXPORT_CONDITIONS[3]]: artifactTarget(sourceTarget, ".cjs"),
            },
      ])
    );

    expect(packageJson.exports).toEqual(expectedExports);
  });
});
