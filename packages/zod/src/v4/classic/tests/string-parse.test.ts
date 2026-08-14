import { expect, test } from "vitest";

import * as z from "zod/v4";

test("string parsing preserves valid input", () => {
  const value = "hello, Zod!";
  expect(z.string().parse(value)).toBe(value);
});
