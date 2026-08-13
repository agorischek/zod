import { expect, test } from "vitest";
import * as z from "../index.js";

test("z.string().parse preserves a valid string", () => {
  const value = "Hello, Zod!";

  expect(z.string().parse(value)).toBe(value);
});
