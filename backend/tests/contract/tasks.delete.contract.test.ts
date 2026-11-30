import request from "supertest";
import { beforeEach, afterAll, expect, it, describe } from "vitest";
import { app } from "@src/app.js";
import { resetDatabase, closeDatabase } from "../helpers/db.js";
import { TASKS_URL, taskUrl } from "../helpers/routes.js";
import { validateAgainstSpec, loadSpec } from "../helpers/contract.js";

/*
  Contract tests for DELETE /api/v1/tasks/:id and DELETE /api/v1/tasks.
  Success responses are 204 with no body, so there is no schema to validate:
  we check the status, the empty body, and that the spec declares a 204.
*/

beforeEach(async () => {
  await resetDatabase();
});

afterAll(async () => {
  await closeDatabase();
});

describe(`DELETE ${TASKS_URL}/:id contract`, () => {
  it("204 with an empty body, and the spec declares 204", async () => {
    const created = await request(app).post(TASKS_URL).send({ title: "Delete me" });

    const res = await request(app).delete(taskUrl(created.body.id));

    expect(res.status).toBe(204);
    expect(res.text).toBe("");
    const spec = await loadSpec();
    expect(spec.paths["/tasks/{id}"].delete.responses["204"]).toBeDefined();
  });

  it("404 response matches the ErrorResponse schema", async () => {
    const res = await request(app).delete(taskUrl(999999));

    expect(res.status).toBe(404);
    expect(await validateAgainstSpec("/tasks/{id}", "delete", 404, res.body)).toEqual([]);
  });
});

describe(`DELETE ${TASKS_URL} (clear all) contract`, () => {
  it("204 with an empty body, and the spec declares 204", async () => {
    await request(app).post(TASKS_URL).send({ title: "One" });

    const res = await request(app).delete(TASKS_URL);

    expect(res.status).toBe(204);
    expect(res.text).toBe("");
    const spec = await loadSpec();
    expect(spec.paths["/tasks"].delete.responses["204"]).toBeDefined();
  });
});