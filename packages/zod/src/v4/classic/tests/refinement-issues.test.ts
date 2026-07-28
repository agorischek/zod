import { expect, test } from "vitest";
import * as z from "zod/v4";

test("superRefine normalizes issues and keeps them continuable by default", () => {
  const schema = z
    .string()
    .superRefine((_, ctx) => {
      ctx.addIssue({ code: "custom", message: "superRefine issue" });
    })
    .refine(() => false, "later issue");

  const result = schema.safeParse("input", { reportInput: true });

  expect(result.error?.issues).toEqual([
    expect.objectContaining({ code: "custom", input: "input", message: "superRefine issue" }),
    expect.objectContaining({ code: "custom", input: "input", message: "later issue" }),
  ]);
});

test("transform normalizes issues and keeps them aborting by default", () => {
  const schema = z
    .string()
    .transform((value, ctx) => {
      ctx.addIssue({ code: "custom", message: "transform issue" });
      return value;
    })
    .pipe(z.string().refine(() => false, "later issue"));

  const result = schema.safeParse("input", { reportInput: true });

  expect(result.error?.issues).toEqual([
    expect.objectContaining({ code: "custom", input: "input", message: "transform issue" }),
  ]);
});
