import request from "supertest";
import { beforeEach, afterAll, expect, it, describe } from "vitest";
import { app } from "@src/app.js";
import { resetDatabase, closeDatabase } from "../helpers/db.js";
import { TASKS_URL, taskUrl } from "../helpers/routes.js";
import { validateAgainstSpec } from "../helpers/contract.js";

// Contract tests for GET /api/v1/tasks/:id. Thin: shape and types only.

beforeEach(async () => {
  await resetDatabase();
});

afterAll(async () => {
  await closeDatabase();
});

describe(`GET ${TASKS_URL}/:id contract`, () => {
  it("200 response matches the Task schema", async () => {
    const created = await request(app).post(TASKS_URL).send({ title: "Find me" });

    const res = await request(app).get(taskUrl(created.body.id));

    expect(res.status).toBe(200);
    expect(await validateAgainstSpec("/tasks/{id}", "get", 200, res.body)).toEqual([]);
  });

  it("404 response matches the ErrorResponse schema", async () => {
    const res = await request(app).get(taskUrl(999999));

    expect(res.status).toBe(404);
    expect(await validateAgainstSpec("/tasks/{id}", "get", 404, res.body)).toEqual([]);
  });

  it("400 response matches the ErrorResponse schema (non-numeric id)", async () => {
    const res = await request(app).get(taskUrl("abc"));

    expect(res.status).toBe(400);
    expect(await validateAgainstSpec("/tasks/{id}", "get", 400, res.body)).toEqual([]);
  });
});