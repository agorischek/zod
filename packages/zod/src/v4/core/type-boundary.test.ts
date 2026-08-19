import { expectTypeOf, test } from "vitest";
import * as z from "zod/v4";

test("preserves distinct Zod input and output types", () => {
  const length = z.string().transform((value) => value.length);

  expectTypeOf<z.input<typeof length>>().toEqualTypeOf<string>();
  expectTypeOf<z.output<typeof length>>().toEqualTypeOf<number>();
});
