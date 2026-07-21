export function test(regex: RegExp, value: string): boolean {
  regex.lastIndex = 0;
  return regex.test(value);
}
