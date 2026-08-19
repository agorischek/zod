import { expectTypeOf, test } from "vitest";
import { fromJSONSchema } from "../from-json-schema.js";
import type { ZodType } from "../schemas.js";

test("fromJSONSchema returns a generic Zod schema", () => {
  const schema = fromJSONSchema({ type: "string" });

  expectTypeOf(schema).toMatchTypeOf<ZodType>();
});
