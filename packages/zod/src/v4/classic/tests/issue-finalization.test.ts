import { expect, test } from "vitest";

import * as z from "zod/v4";

function expectContextualIssues(result: z.ZodSafeParseResult<unknown>): void {
  expect(result.success).toBe(false);
  if (result.success) return;

  const issue = result.error.issues[0]!;
  expect(issue.message).toBe("contextual");
  expect(issue.path).toEqual(["value"]);
  expect(issue.code).toBe("invalid_union");

  if (issue.code === "invalid_union") {
    expect(issue.errors.flat().map((nestedIssue) => nestedIssue.message)).toEqual(["contextual", "contextual"]);
  }
}

test("finalizes top-level and nested issues consistently", async () => {
  const schema = z.object({ value: z.union([z.string(), z.number()]) });
  const context = { error: () => "contextual" };
  const input = { value: true };

  expectContextualIssues(schema.safeParse(input, context));
  expectContextualIssues(await schema.safeParseAsync(input, context));
});
