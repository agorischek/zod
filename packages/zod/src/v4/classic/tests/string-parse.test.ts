import { expect, test } from "vitest";
import * as z from "zod/v4";

test("string parse preserves a valid string", () => {
  const value = "Zod preserves this valid string: 42!";

  expect(z.string().parse(value)).toBe(value);
});
