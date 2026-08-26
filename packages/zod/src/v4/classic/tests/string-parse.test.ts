import { expect, test } from "vitest";

import * as z from "zod/v4";

test("parse preserves valid strings", () => {
  const input = "Hello, Zod! 123";

  expect(z.string().parse(input)).toBe(input);
});
