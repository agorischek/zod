import { $ZodAsyncError } from "./core.js";

export function assertSync<T>(value: T | Promise<T>): T;
export function assertSync(value: unknown): unknown {
  if (value instanceof Promise) {
    throw new $ZodAsyncError();
  }
  return value;
}
