import { expect, test } from "vitest";

import * as z from "zod/v4";

test("config ignores inherited options", () => {
  const inherited = { customError: () => "inherited" };
  const config = Object.create(inherited) as Record<string, never>;

  z.config(config);

  expect(z.config().customError).toBeUndefined();
});
