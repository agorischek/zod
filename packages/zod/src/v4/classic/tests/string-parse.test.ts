import { expect, test } from "vitest";

import * as z from "zod/v4";

test("z.string().parse preserves valid strings", () => {
  const input = "hello, Zod!";
  expect(z.string().parse(input)).toBe(input);
});
