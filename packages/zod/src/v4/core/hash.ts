import * as regexes from "./regexes.js";
import type { HashAlgorithm, HashEncoding, HashFormat } from "./util.js";

export function getHashRegex(algorithm: HashAlgorithm, encoding: HashEncoding = "hex") {
  const format = `${algorithm}_${encoding}` as HashFormat;
  const regex = regexes[format];
  if (!regex) throw new Error(`Unrecognized hash format: ${format}`);
  return { format, regex };
}
