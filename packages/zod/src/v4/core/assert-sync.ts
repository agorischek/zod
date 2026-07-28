import { $ZodAsyncError } from "./core.js";

export function assertSync<T>(result: T | Promise<T>): T {
  if (result instanceof Promise) {
    throw new $ZodAsyncError();
  }
  return result;
}
