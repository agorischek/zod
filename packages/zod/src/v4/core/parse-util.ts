import * as core from "./core.js";
import type * as errors from "./errors.js";
import type * as schemas from "./schemas.js";
import * as util from "./util.js";

type ZodErrorClass = { new (issues: errors.$ZodIssue[]): errors.$ZodError };

function finalizeSafeParseResult<T extends schemas.$ZodType>(
  result: schemas.ParsePayload,
  ctx: schemas.ParseContextInternal,
  Err: ZodErrorClass
): util.SafeParseResult<core.output<T>> {
  if (result.issues.length) {
    return {
      success: false,
      error: new Err(result.issues.map((issue) => util.finalizeIssue(issue, ctx, core.config()))),
    };
  }
  return { success: true, data: result.value as core.output<T> };
}

export function runSafeParse<T extends schemas.$ZodType>(
  schema: T,
  value: unknown,
  ctx: schemas.ParseContextInternal,
  Err: ZodErrorClass
): util.MaybeAsync<util.SafeParseResult<core.output<T>>> {
  const result = schema._zod.run({ value, issues: [] }, ctx);
  if (result instanceof Promise) {
    return result.then((result) => finalizeSafeParseResult<T>(result, ctx, Err));
  }
  return finalizeSafeParseResult<T>(result, ctx, Err);
}

export function runSafeParseAuto<T extends schemas.$ZodType>(
  schema: T,
  value: unknown,
  Err: ZodErrorClass
): util.MaybeAsync<util.SafeParseResult<core.output<T>>> {
  try {
    return runSafeParse(schema, value, { async: false }, Err);
  } catch (error) {
    if (!(error instanceof core.$ZodAsyncError)) throw error;
    return runSafeParse(schema, value, { async: true }, Err);
  }
}
