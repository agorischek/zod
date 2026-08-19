import { expectTypeOf, test } from "vitest";

import { z } from "../index";

test("string schemas retain their output type at the parse boundary", () => {
  expectTypeOf(z.string().parse("value")).toEqualTypeOf<string>();
  expectTypeOf(z.string().safeParse("value")).toEqualTypeOf<
    | { success: true; data: string }
    | { success: false; error: z.ZodError<string> }
  >();
});
