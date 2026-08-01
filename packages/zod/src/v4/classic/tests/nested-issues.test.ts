import { expect, test } from "vitest";
import * as z from "zod/v4";

test("property checks preserve nested issue paths", () => {
  const schema = z.string().check(z.property("length", z.number().min(10)));
  const result = schema.safeParse("short");

  expect(result.success).toBe(false);
  expect(result.error!.issues.map((issue) => issue.path)).toEqual([["length"]]);
});

test("array elements preserve nested issue paths", () => {
  const schema = z.array(z.string().min(10));
  const result = schema.safeParse(["short"]);

  expect(result.success).toBe(false);
  expect(result.error!.issues.map((issue) => issue.path)).toEqual([[0]]);
});

test("async property checks preserve nested issue paths", async () => {
  const length = z.number().refine(async (value) => value >= 10);
  const schema = z.string().check(z.property("length", length));
  const result = await schema.safeParseAsync("short");

  expect(result.success).toBe(false);
  expect(result.error!.issues.map((issue) => issue.path)).toEqual([["length"]]);
});

test("async array elements preserve nested issue paths", async () => {
  const element = z.string().refine(async (value) => value.length >= 10);
  const result = await z.array(element).safeParseAsync(["short"]);

  expect(result.success).toBe(false);
  expect(result.error!.issues.map((issue) => issue.path)).toEqual([[0]]);
});
