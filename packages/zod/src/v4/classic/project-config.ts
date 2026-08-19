import * as z from "./external.js";

export const projectConfigSchema = z
  .object({
    name: z.string().trim().min(1),
    version: z.string().trim().min(1),
    private: z.boolean().optional(),
  })
  .strict();

export type ProjectConfig = z.infer<typeof projectConfigSchema>;
