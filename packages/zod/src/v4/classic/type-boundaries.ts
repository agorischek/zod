import type * as core from "../core/index.js";

/** The input accepted at a schema boundary, before parsing. */
export type SchemaInput<T extends core.$ZodType> = core.input<T>;

/** The output produced after a schema successfully parses. */
export type SchemaOutput<T extends core.$ZodType> = core.output<T>;
