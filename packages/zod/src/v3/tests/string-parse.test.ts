import { expect, test } from "vitest";

import * as z from "zod/v3";

test("string parse preserves valid input", () => {
  const input = "Hello, world!";
  expect(z.string().parse(input)).toBe(input);
});
