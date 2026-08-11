import { expect, test } from "vitest";

import * as z from "zod/v4";

test("parse preserves a valid string", () => {
  const value = "hello world";
  expect(z.string().parse(value)).toBe(value);
});
