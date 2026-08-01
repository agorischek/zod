import { expect, test } from "vitest";
import * as z from "zod/v4";

import { isValidBase64, isValidBase64URL } from "../schemas.js";

test("shared base64 validation supports schema and decoding paths", () => {
  expect(isValidBase64("SGVsbG8=")).toBe(true);
  expect(isValidBase64("SGVs bG8=")).toBe(false);

  expect(isValidBase64URL("-_8")).toBe(true);
  expect(isValidBase64URL("-_8=")).toBe(false);
  expect(z.base64url().safeParse("-_8").success).toBe(true);
  expect(z.base64url().safeParse("-_8=").success).toBe(false);

  expect(Array.from(z.util.base64urlToUint8Array("-_8"))).toEqual([251, 255]);
});
