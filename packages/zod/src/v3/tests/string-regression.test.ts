import { expect, test } from "vitest";

import { z } from "../index.js";

test("string parsing preserves a valid string", () => {
  const value = "Hello, Zod! 123";

  expect(z.string().parse(value)).toBe(value);
});
