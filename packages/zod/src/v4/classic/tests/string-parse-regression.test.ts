import { expect, test } from "vitest";
import { z } from "../index.js";

test("string parse preserves a valid string", () => {
  const value = "Zod preserves this string.";

  expect(z.string().parse(value)).toBe(value);
});
