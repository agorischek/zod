import * as regexes from "./regexes.js";
import type { HashAlgorithm, HashEncoding } from "./util.js";

export function resolveHashFormat<Alg extends HashAlgorithm, Enc extends HashEncoding = "hex">(
  algorithm: Alg,
  encoding?: Enc
): { format: `${Alg}_${Enc}`; regex: RegExp } {
  const format = `${algorithm}_${encoding ?? "hex"}` as `${Alg}_${Enc}`;
  const regex = regexes[format as keyof typeof regexes] as RegExp | undefined;
  if (!regex) throw new Error(`Unrecognized hash format: ${format}`);
  return { format, regex };
}
