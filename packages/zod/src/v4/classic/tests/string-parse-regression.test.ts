import { expect, test } from "vitest";
import * as z from "zod/v4";

test("string parse preserves valid strings", () => {
  const value = "preserved string";

  expect(z.string().parse(value)).toBe(value);
});
