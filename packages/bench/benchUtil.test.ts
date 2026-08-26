import { expectTypeOf, test } from "vitest";
import { makeSchema } from "./benchUtil.js";

test("makeSchema only accepts Zod schema factories", () => {
  const schemas = makeSchema((z) => z.string());

  expectTypeOf(schemas.zod3).toHaveProperty("parse");
  expectTypeOf(schemas.zod4).toHaveProperty("parse");

  if (false) {
    // @ts-expect-error benchmark factories must return a Zod schema
    makeSchema(() => "not a schema");
  }
});
