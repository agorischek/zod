import { expect, test } from "vitest";
import * as z from "../../mini/index.js";
import { $ZodAsyncError } from "../core.js";
import { parse, parseAsync, safeParse, safeParseAsync } from "../parse.js";
import type { $ZodType } from "../schemas.js";

test("sync parse entry points reject asynchronous schema results", async () => {
  const schema = {
    _zod: {
      run: async () => ({ value: "ok", issues: [] }),
    },
  } as unknown as $ZodType;

  expect(() => parse(schema, "input")).toThrowError($ZodAsyncError);
  expect(() => safeParse(schema, "input")).toThrowError($ZodAsyncError);
  await expect(parseAsync(schema, "input")).resolves.toBe("ok");
  await expect(safeParseAsync(schema, "input")).resolves.toEqual({ success: true, data: "ok" });
});

test("sync schema checks reject asynchronous results", async () => {
  const schema = z.string().check(z.refine(async () => true));

  expect(() => z.parse(schema, "input")).toThrowError($ZodAsyncError);
  expect(() => z.safeParse(schema, "input")).toThrowError($ZodAsyncError);
  await expect(z.parseAsync(schema, "input")).resolves.toBe("input");
  await expect(z.safeParseAsync(schema, "input")).resolves.toEqual({ success: true, data: "input" });
});
