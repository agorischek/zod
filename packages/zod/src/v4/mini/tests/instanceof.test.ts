import { expect, expectTypeOf, test, vi } from "vitest";
import * as z from "zod/v4-mini";

test("validates class instances and subclasses", () => {
  abstract class Base {
    constructor(public value: string) {}
  }
  class Child extends Base {}

  const schema = z.instanceof(Base);
  const child = new Child("value");

  expect(z.parse(schema, child)).toBe(child);
  expectTypeOf(schema).toEqualTypeOf<z.ZodMiniCustom<Base, Base>>();
});

test("reports invalid_type with configured details", () => {
  class Example {}
  const schema = z.instanceof(Example, { error: "Not an example", path: ["value"] });
  const result = z.safeParse(schema, {});

  expect(result.success).toBe(false);
  if (!result.success) {
    expect(result.error.issues).toEqual([
      expect.objectContaining({
        code: "invalid_type",
        expected: "Example",
        message: "Not an example",
        path: ["value"],
      }),
    ]);
  }
});

test("aborts subsequent checks after an invalid instance", () => {
  class Example {}
  const check = vi.fn(() => true);
  const schema = z.instanceof(Example).check(z.refine(check));

  expect(z.safeParse(schema, null).success).toBe(false);
  expect(check).not.toHaveBeenCalled();
});
