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
    Object.assign(
      globalConfig,
      Object.fromEntries(
        Object.entries(config).filter(
          ([key]) => key !== "__proto__" && key !== "constructor" && key !== "prototype"
        )
      )
    );
  }
  return globalConfig;
}
