import { expect, test } from "vitest";
import * as z from "zod/v4";

test("array validation prefixes child issue paths", async () => {
  const schema = z.array(z.string().refine(async () => false, "invalid element"));
  const result = await schema.safeParseAsync(["value"]);

  expect(result.success).toBe(false);
  expect(result.error?.issues).toMatchObject([
    {
      code: "custom",
      message: "invalid element",
      path: [0],
    },
  ]);
});

test("property checks prefix synchronous child issue paths", () => {
  const schema = z.string().check(z.property("length", z.number().min(5)));
  const result = schema.safeParse("abc");

  expect(result.success).toBe(false);
  expect(result.error?.issues).toMatchObject([
    {
      code: "too_small",
      path: ["length"],
    },
  ]);
});

test("property checks prefix asynchronous child issue paths", async () => {
  const schema = z.string().check(
    z.property(
      "length",
      z.number().refine(async () => false, "invalid length")
    )
  );
  const result = await schema.safeParseAsync("abc");

  expect(result.success).toBe(false);
  expect(result.error?.issues).toMatchObject([
    {
      code: "custom",
      message: "invalid length",
      path: ["length"],
    },
  ]);
});
