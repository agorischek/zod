import { expect, test } from "vitest";
import * as z from "zod/v4";

test("z.string().parse preserves a valid string", () => {
  const input = "valid string: 123!";
  expect(z.string().parse(input)).toBe(input);
});
