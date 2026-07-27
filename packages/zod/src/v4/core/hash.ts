import * as regexes from "./regexes.js";
import type { HashAlgorithm, HashEncoding, HashFormat } from "./util.js";

const hashRegexes: Record<HashFormat, RegExp> = {
  md5_hex: regexes.md5_hex,
  md5_base64: regexes.md5_base64,
  md5_base64url: regexes.md5_base64url,
  sha1_hex: regexes.sha1_hex,
  sha1_base64: regexes.sha1_base64,
  sha1_base64url: regexes.sha1_base64url,
  sha256_hex: regexes.sha256_hex,
  sha256_base64: regexes.sha256_base64,
  sha256_base64url: regexes.sha256_base64url,
  sha384_hex: regexes.sha384_hex,
  sha384_base64: regexes.sha384_base64,
  sha384_base64url: regexes.sha384_base64url,
  sha512_hex: regexes.sha512_hex,
  sha512_base64: regexes.sha512_base64,
  sha512_base64url: regexes.sha512_base64url,
};

export function resolveHashFormat<Alg extends HashAlgorithm, Enc extends HashEncoding = "hex">(
  algorithm: Alg,
  encoding: Enc = "hex" as Enc
): { format: `${Alg}_${Enc}`; regex: RegExp } {
  const format = `${algorithm}_${encoding}` as `${Alg}_${Enc}`;
  const regex = hashRegexes[format];
  if (!regex) throw new Error(`Unrecognized hash format: ${format}`);
  return { format, regex };
}
