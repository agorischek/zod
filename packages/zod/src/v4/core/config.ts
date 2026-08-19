import type * as errors from "./errors.js";

export interface $ZodConfig {
  /** Custom error map. Overrides `config().localeError`. */
  customError?: errors.$ZodErrorMap | undefined;
  /** Localized error map. Lowest priority. */
  localeError?: errors.$ZodErrorMap | undefined;
}

export const globalConfig: $ZodConfig = {};

export function config(config?: Partial<$ZodConfig>): $ZodConfig {
  if (config) {
    for (const key of ["customError", "localeError"] as const) {
      if (Object.prototype.hasOwnProperty.call(config, key)) {
        globalConfig[key] = config[key];
      }
    }
  }
  return globalConfig;
}
