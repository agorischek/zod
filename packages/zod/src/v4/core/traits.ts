export function hasZodTrait(value: unknown, trait: string): boolean {
  return (value as any)?._zod?.traits?.has(trait) === true;
}
