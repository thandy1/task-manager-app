import { expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { specVersion } from "../helpers/contract.js";

// The spec's info.version must match the release version in package.json.
it("OpenAPI info.version equals backend/package.json version", async () => {
  const pkgPath = path.resolve(
    path.dirname(fileURLToPath(import.meta.url)),
    "../../package.json",
  );
  const pkg = JSON.parse(readFileSync(pkgPath, "utf8")) as { version: string };

  expect(await specVersion()).toBe(pkg.version);
});