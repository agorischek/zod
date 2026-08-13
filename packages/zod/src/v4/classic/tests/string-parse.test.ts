import { expect, test } from "vitest";

import * as z from "../index.js";

test("string parsing preserves the input", () => {
  expect(z.string().parse("representative valid string")).toBe("representative valid string");
});
