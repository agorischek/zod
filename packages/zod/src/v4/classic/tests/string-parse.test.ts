import { expect, test } from "vitest";

import * as z from "../index.js";

test("string parse preserves valid input", () => {
  const input = "Hello, Zod!";
  expect(z.string().parse(input)).toBe(input);
});
