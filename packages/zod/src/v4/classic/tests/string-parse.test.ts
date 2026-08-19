import { expect, test } from "vitest";
import * as z from "../index.js";

test("string parse preserves a valid string", () => {
  const value = "valid string";

  expect(z.string().parse(value)).toBe(value);
});
