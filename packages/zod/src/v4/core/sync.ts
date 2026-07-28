import { $ZodAsyncError } from "./core.js";

export function assertSync<T>(result: T): asserts result is Exclude<T, Promise<unknown>> {
  if (result instanceof Promise) {
    throw new $ZodAsyncError();
  }
}
