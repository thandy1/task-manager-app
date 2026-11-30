
import SwaggerParser from "@apidevtools/swagger-parser";
import _Ajv2020 from "ajv/dist/2020.js";
import _addFormats from "ajv-formats";
import { fileURLToPath } from "node:url";
import path from "node:path";

// These packages expose their actual class/function inside a `.default` property.
// We extract them so we can use them directly.
const Ajv2020 = _Ajv2020.default;
const addFormats = _addFormats.default;

type HttpMethod = "get" | "post" | "patch" | "delete";

// Build the absolute path to the OpenAPI specification file.
// import.meta.url identifies this file's location.
const SPEC_PATH = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../../openapi.yaml",
);

// Create an Ajv validator.
// strict: false allows OpenAPI-specific keywords like `example`.
// allErrors: true collects all validation errors instead of stopping at the first one.
const ajv = new Ajv2020({ strict: false, allErrors: true });

// Add additional format checks, such as dates, emails, and URIs.
addFormats(ajv);

// Store the loaded specification so we only have to read and process it once.
let specPromise: Promise<any> | undefined;

/**
 * Load and process the OpenAPI specification.
 * Resolve `$ref` references so schemas can be accessed directly.
 * Cache the result so subsequent calls reuse the same specification.
 */
export function loadSpec() {
  specPromise ??= SwaggerParser.dereference(SPEC_PATH);
  return specPromise;
}

/**
 * Check whether an API response matches the schema defined in OpenAPI.
 *
 * Uses the endpoint path, HTTP method, and response status
 * to find the correct response schema.
 *
 * Returns validation errors. An empty array means the response is valid.
 *
 * Example specPath: "/tasks/{id}"
 */
export async function validateAgainstSpec(
  specPath: string,
  method: HttpMethod,
  status: number,
  body: unknown,
) {
  // Get the OpenAPI specification.
  const spec = await loadSpec();

  // Find the documented response for this endpoint and status code.
  const response = spec.paths?.[specPath]?.[method]?.responses?.[String(status)];

  // Stop if the specification doesn't document this response.
  if (!response) {
    throw new Error(
      `Spec has no ${status} response for ${method.toUpperCase()} ${specPath}`
    );
  }

  // Get the expected JSON response structure from the specification.
  const schema = response.content?.["application/json"]?.schema;

  // Stop if there is no JSON response schema to validate against.
  if (!schema) {
    throw new Error(
      `Spec declares no JSON body for ${method.toUpperCase()} ${specPath} ${status}`
    );
  }

  // Create a validator using the expected response structure.
  const validate = ajv.compile(schema);

  // Check the actual API response against that structure.
  validate(body);

  // Return any validation errors, or an empty array if everything matches.
  return validate.errors ?? [];
}

/**
 * Read the API version from OpenAPI.
 * Tests can compare it with the version in package.json
 * to make sure both describe the same API release.
 */
export async function specVersion(): Promise<string> {
  return (await loadSpec()).info.version;
}
