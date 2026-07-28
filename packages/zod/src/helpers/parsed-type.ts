export type ParsedType =
  | "string"
  | "number"
  | "bigint"
  | "boolean"
  | "symbol"
  | "undefined"
  | "object"
  | "function"
  | "date"
  | "array"
  | "map"
  | "set"
  | "nan"
  | "null"
  | "promise";

export function classifyParsedType(data: any, detectFile: false): ParsedType | undefined;
export function classifyParsedType(data: any, detectFile: true): ParsedType | "file" | undefined;
export function classifyParsedType(data: any, detectFile: boolean): ParsedType | "file" | undefined {
  const type = typeof data;

  switch (type) {
    case "undefined":
    case "string":
    case "boolean":
    case "function":
    case "bigint":
    case "symbol":
      return type;
    case "number":
      return Number.isNaN(data) ? "nan" : "number";
    case "object":
      if (Array.isArray(data)) return "array";
      if (data === null) return "null";
      if (data.then && typeof data.then === "function" && data.catch && typeof data.catch === "function") {
        return "promise";
      }
      if (typeof Map !== "undefined" && data instanceof Map) return "map";
      if (typeof Set !== "undefined" && data instanceof Set) return "set";
      if (typeof Date !== "undefined" && data instanceof Date) return "date";
      if (detectFile && typeof File !== "undefined" && data instanceof File) return "file";
      return "object";
  }
}
