import { expect, test } from "vitest";
import * as z from "../index.js";

test("string parsing preserves valid strings", () => {
  const value = "Zod preserves this string.";

  expect(z.string().parse(value)).toBe(value);
});
