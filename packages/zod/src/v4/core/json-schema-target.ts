import type { JSONSchemaGeneratorParams, ToJSONSchemaContext } from "./to-json-schema.js";

export function normalizeJSONSchemaTarget(
  target: JSONSchemaGeneratorParams["target"]
): ToJSONSchemaContext["target"] {
  if (target === "draft-4") return "draft-04";
  if (target === "draft-7") return "draft-07";
  return target ?? "draft-2020-12";
}
