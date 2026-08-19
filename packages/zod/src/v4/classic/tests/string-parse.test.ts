import { expect, test } from "vitest";
import * as z from "zod/v4";

test("string parse preserves a valid string", () => {
  const value = "Zod preserves this string: 123!";

  expect(z.string().parse(value)).toBe(value);
});
