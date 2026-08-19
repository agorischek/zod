import { z } from "zod";

export const projectConfigSchema = z
  .object({
    name: z.string().min(1),
    version: z.string().min(1),
  })
  .strict();

export type ProjectConfig = z.infer<typeof projectConfigSchema>;
