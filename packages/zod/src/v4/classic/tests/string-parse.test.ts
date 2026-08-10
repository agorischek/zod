import { expect, test } from "vitest";
import { z } from "zod/v4";

test("string parse preserves valid input", () => {
  expect(z.string().parse("hello, world!")).toBe("hello, world!");
});
