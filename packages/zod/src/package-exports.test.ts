import { expect, test } from "vitest";
import { checkPackageExports } from "../../../scripts/check-exports.js";

test("package export maps stay aligned", () => {
  expect(checkPackageExports).not.toThrow();
});
