import { expect, test } from "vitest";
import { z } from "../index.js";

test("string parsing preserves valid strings", () => {
  const value = "preserve-this string: 123!";

  expect(z.string().parse(value)).toBe(value);
});
