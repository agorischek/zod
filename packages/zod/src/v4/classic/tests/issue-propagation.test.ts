import { expect, test } from "vitest";
import * as z from "zod/v4";

test("prefixes nested issues from schemas and property checks", () => {
  const arrayResult = z.array(z.object({ name: z.string().min(3) })).safeParse([{ name: "x" }]);
  expect(arrayResult.error?.issues.map((issue) => issue.path)).toEqual([[0, "name"]]);

  const propertyResult = z
    .object({ name: z.string() })
    .check(z.property("name", z.string().min(3)))
    .safeParse({ name: "x" });
  expect(propertyResult.error?.issues.map((issue) => issue.path)).toEqual([["name"]]);
});

test("prefixes issues from async property checks", async () => {
  const result = await z
    .object({ name: z.string() })
    .check(z.property("name", z.string().refine(async (name) => name.length >= 3)))
    .safeParseAsync({ name: "x" });

  expect(result.error?.issues.map((issue) => issue.path)).toEqual([["name"]]);
});
