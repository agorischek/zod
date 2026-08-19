import { ZodString } from "./schemas.js";

/**
 * Narrows an unknown schema at the runtime boundary before string-specific APIs are used.
 */
export function isZodString(schema: unknown): schema is ZodString {
  return schema instanceof ZodString;
}
