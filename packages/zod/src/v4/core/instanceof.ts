import type * as schemas from "./schemas.js";
import type * as util from "./util.js";

export function configureInstanceOf(inst: schemas.$ZodCustom, cls: typeof util.Class): void {
  inst._zod.bag.Class = cls;
  inst._zod.check = (payload) => {
    if (payload.value instanceof cls) return;
    payload.issues.push({
      code: "invalid_type",
      expected: cls.name,
      input: payload.value,
      inst,
      path: [...(inst._zod.def.path ?? [])],
    });
  };
}
