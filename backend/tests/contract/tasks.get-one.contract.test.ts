import request from "supertest";
import { beforeEach, afterAll, expect, it, describe } from "vitest";
import { app } from "@src/app.js";
import { resetDatabase, closeDatabase } from "../helpers/db.js";
import { TASKS_URL } from "../helpers/routes.js";
import { validateAgainstSpec } from "../helpers/contract.js";

// Contract tests for GET /api/v1/tasks. Thin: shape and types only.

beforeEach(async () => {
  await resetDatabase();
});

afterAll(async () => {
  await closeDatabase();
});

describe(`GET ${TASKS_URL} contract`, () => {
  it("200 response matches the spec when there are no tasks", async () => {
    const res = await request(app).get(TASKS_URL);

    expect(res.status).toBe(200);
    expect(await validateAgainstSpec("/tasks", "get", 200, res.body)).toEqual([]);
  });

  it("200 response matches the spec when tasks exist", async () => {
    await request(app).post(TASKS_URL).send({ title: "One" });
    await request(app).post(TASKS_URL).send({
      title: "Two",
      description: "Details",
      dueDate: "2026-12-09",
      priority: "HIGH",
      status: "DONE",
    });

    const res = await request(app).get(TASKS_URL);

    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(2);
    expect(await validateAgainstSpec("/tasks", "get", 200, res.body)).toEqual([]);
  });
});