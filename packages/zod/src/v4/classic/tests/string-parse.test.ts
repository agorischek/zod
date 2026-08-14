import { expect, test } from "vitest";
import * as z from "../index.js";

test("z.string().parse preserves valid strings", () => {
  expect(z.string().parse("hello, Zod!")).toBe("hello, Zod!");
});
