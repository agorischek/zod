import { expectTypeOf, test } from "vitest";

import * as core from "../index.js";

test("preserves the string type at the core schema boundary", () => {
  const schema = {} as core.$ZodString<"value">;

  expectTypeOf(schema._zod).toEqualTypeOf<core.$ZodStringInternals<"value">>();
});
