import type { $ZodErrorMap } from "./errors.js";

export interface $ZodConfig {
  customError?: $ZodErrorMap | undefined;
  localeError?: $ZodErrorMap | undefined;
  jitless?: boolean | undefined;
}

export const globalConfig: $ZodConfig = {};

export function config(newConfig?: Partial<$ZodConfig>): $ZodConfig {
  if (newConfig) {
    if (Object.prototype.hasOwnProperty.call(newConfig, "customError")) {
      globalConfig.customError = newConfig.customError;
    }
    if (Object.prototype.hasOwnProperty.call(newConfig, "localeError")) {
      globalConfig.localeError = newConfig.localeError;
    }
    if (Object.prototype.hasOwnProperty.call(newConfig, "jitless")) {
      globalConfig.jitless = newConfig.jitless;
    }
  }

  return globalConfig;
}
