import request from "supertest";
import { beforeEach, afterAll, expect, it, describe } from "vitest";
import { app } from "@src/app.js";
import { resetDatabase, closeDatabase } from "../helpers/db.js";
import { TASKS_URL, taskUrl } from "../helpers/routes.js";
import { validateAgainstSpec } from "../helpers/contract.js";

// Contract tests for PATCH /api/v1/tasks/:id. Thin: shape and types only.

beforeEach(async () => {
  await resetDatabase();
});

afterAll(async () => {
  await closeDatabase();
});

describe(`PATCH ${TASKS_URL}/:id contract`, () => {
  it("200 response matches the Task schema", async () => {
    const created = await request(app).post(TASKS_URL).send({ title: "Edit me" });

    const res = await request(app)
      .patch(taskUrl(created.body.id))
      .send({ title: "Edited", status: "DONE" });

    expect(res.status).toBe(200);
    expect(await validateAgainstSpec("/tasks/{id}", "patch", 200, res.body)).toEqual([]);
  });

  it("200 response matches the schema when nullable fields are cleared", async () => {
    const created = await request(app)
      .post(TASKS_URL)
      .send({ title: "Clear me", description: "x", dueDate: "2026-12-09" });

    const res = await request(app)
      .patch(taskUrl(created.body.id))
      .send({ description: "", dueDate: null });

    expect(res.status).toBe(200);
    expect(await validateAgainstSpec("/tasks/{id}", "patch", 200, res.body)).toEqual([]);
  });

  it("400 response matches the ErrorResponse schema (empty body)", async () => {
    const created = await request(app).post(TASKS_URL).send({ title: "Bad edit" });

    const res = await request(app).patch(taskUrl(created.body.id)).send({});

    expect(res.status).toBe(400);
    expect(await validateAgainstSpec("/tasks/{id}", "patch", 400, res.body)).toEqual([]);
  });

  it("404 response matches the ErrorResponse schema", async () => {
    const res = await request(app).patch(taskUrl(999999)).send({ title: "Nope" });

    expect(res.status).toBe(404);
    expect(await validateAgainstSpec("/tasks/{id}", "patch", 404, res.body)).toEqual([]);
  });
});