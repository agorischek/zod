import { expect, test } from "vitest";
import { z } from "../index.js";

test("string parse preserves valid string input", () => {
  const input = "valid string";

  expect(z.string().parse(input)).toBe(input);
});
