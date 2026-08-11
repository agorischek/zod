import { expect, test } from "vitest";

import * as z from "zod/v4";

test("parse preserves a valid string", () => {
  const input = "hello, world";
  expect(z.string().parse(input)).toBe(input);
});
