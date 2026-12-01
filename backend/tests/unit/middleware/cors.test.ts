import { describe, it, expect } from "vitest";
import request from "supertest";
import { app } from "@src/app.js";
import { ALLOWED_ORIGIN, DISALLOWED_ORIGIN } from "../../helpers/cors.js";

// No resetDatabase() hook here: these tests only check CORS response headers.
// /health and OPTIONS preflight are answered before any Prisma call, so no
// rows are read or written. Keeping the DB out of this file also means it
// passes even when Docker is down.

describe("CORS", () => {
  it("allows a configured origin", async () => {
    const res = await request(app).get("/health").set("Origin", ALLOWED_ORIGIN);
    expect(res.headers["access-control-allow-origin"]).toBe(ALLOWED_ORIGIN);
  });

  it("answers preflight for PATCH", async () => {
    const res = await request(app)
      .options("/api/v1/tasks/1")
      .set("Origin", ALLOWED_ORIGIN)
      .set("Access-Control-Request-Method", "PATCH");
    expect(res.status).toBe(204);
    expect(res.headers["access-control-allow-methods"]).toContain("PATCH");
  });

  it("does not allow an unlisted origin", async () => {
    const res = await request(app).get("/health").set("Origin", DISALLOWED_ORIGIN);
    expect(res.headers["access-control-allow-origin"]).toBeUndefined();
  });
});