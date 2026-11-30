import SwaggerParser from "@apidevtools/swagger-parser";
import _Ajv2020 from "ajv/dist/2020.js";
import _addFormats from "ajv-formats";
import { fileURLToPath } from "node:url";
import path from "node:path";

// CJS packages under NodeNext: the real export is on `.default`.
const Ajv2020 = _Ajv2020.default;
const addFormats = _addFormats.default;

type HttpMethod = "get" | "post" | "patch" | "delete";

const SPEC_PATH = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../../openapi.yaml",
);

// Strict mode off: OpenAPI keywords like `example` are unknown to JSON Schema.
const ajv = new Ajv2020({ strict: false, allErrors: true });
addFormats(ajv);

let specPromise: Promise<any> | undefined;

/** Parse and dereference the spec once per test file; every `$ref` becomes an inline schema. */
export function loadSpec() {
  specPromise ??= SwaggerParser.dereference(SPEC_PATH);
  return specPromise;
}

/**
 * Validates a response body against the schema the spec declares for
 * path + method + status. Returns the Ajv errors (empty array = valid) so a
 * failing test prints exactly which field broke the contract.
 * `specPath` is the path as written in the spec, e.g. "/tasks/{id}".
 */
export async function validateAgainstSpec(
  specPath: string,
  method: HttpMethod,
  status: number,
  body: unknown,
) {
  const spec = await loadSpec();
  const response = spec.paths?.[specPath]?.[method]?.responses?.[String(status)];
  if (!response) {
    throw new Error(`Spec has no ${status} response for ${method.toUpperCase()} ${specPath}`);
  }
  const schema = response.content?.["application/json"]?.schema;
  if (!schema) {
    throw new Error(`Spec declares no JSON body for ${method.toUpperCase()} ${specPath} ${status}`);
  }
  const validate = ajv.compile(schema);
  validate(body);
  return validate.errors ?? [];
}

/** Reads `info.version` so a test can assert it matches package.json. */
export async function specVersion(): Promise<string> {
  return (await loadSpec()).info.version;
}