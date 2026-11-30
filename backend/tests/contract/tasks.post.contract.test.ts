import request from "supertest";
import { beforeEach, afterAll, expect, it, describe } from "vitest";
import { app } from "@src/app.js";
import { resetDatabase, closeDatabase } from "../helpers/db.js";
import { TASKS_URL } from "../helpers/routes.js";
import { validateAgainstSpec } from "../helpers/contract.js";

/*
  Contract tests for POST /api/v1/tasks.

  Goal: the real API responses match the schemas declared in backend/openapi.yaml.
  These are deliberately thin: they check shape and types, not specific values.
  Behavior (defaults, trimming, limits) is covered by the integration tests.
*/

beforeEach(async () => {
  await resetDatabase();
});

afterAll(async () => {
  await closeDatabase();
});

describe(`POST ${TASKS_URL} contract`, () => {
  it("201 response matches the Task schema (title only)", async () => {
    const res = await request(app).post(TASKS_URL).send({ title: "Contract" });

    expect(res.status).toBe(201);
    expect(await validateAgainstSpec("/tasks", "post", 201, res.body)).toEqual([]);
  });

  it("201 response matches the Task schema (all fields)", async () => {
    const res = await request(app).post(TASKS_URL).send({
      title: "Full",
      description: "Details",
      dueDate: "2026-12-09",
      priority: "HIGH",
      status: "IN_PROGRESS",
    });

    expect(res.status).toBe(201);
    expect(await validateAgainstSpec("/tasks", "post", 201, res.body)).toEqual([]);
  });

  it("400 response matches the ErrorResponse schema", async () => {
    const res = await request(app).post(TASKS_URL).send({ title: "" });

    expect(res.status).toBe(400);
    expect(await validateAgainstSpec("/tasks", "post", 400, res.body)).toEqual([]);
  });
});