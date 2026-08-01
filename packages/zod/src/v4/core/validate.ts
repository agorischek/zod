import * as regexes from "./regexes.js";

export function isValidBase64(data: string): boolean {
  if (data === "") return true;
  // atob ignores whitespace, so reject it up front.
  if (/\s/.test(data)) return false;
  if (data.length % 4 !== 0) return false;
  try {
    // @ts-ignore
    atob(data);
    return true;
  } catch {
    return false;
  }
}

export function base64urlToBase64(data: string): string {
  const base64 = data.replace(/[-_]/g, (char) => (char === "-" ? "+" : "/"));
  return base64.padEnd(Math.ceil(base64.length / 4) * 4, "=");
}

export function isValidBase64URL(data: string): boolean {
  return regexes.base64url.test(data) && isValidBase64(base64urlToBase64(data));
}
