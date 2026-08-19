import { expect, test } from "vitest";
import { z } from "../index.js";

test("string parse preserves valid strings", () => {
  const value = "valid string: 123!";

  expect(z.string().parse(value)).toBe(value);
});
