import { expect, test } from "vitest";

import * as z from "../index.js";

test("string parse preserves valid strings", () => {
  const value = "hello, Zod!";
  expect(z.string().parse(value)).toBe(value);
});
