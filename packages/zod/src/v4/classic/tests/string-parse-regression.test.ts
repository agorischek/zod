import { expect, test } from "vitest";
import * as z from "../index.js";

test("string parsing preserves a valid string", () => {
  const input = "hello, Zod!";

  expect(z.string().parse(input)).toBe(input);
});
