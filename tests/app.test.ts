import { describe, it, expect } from "vitest";
import request from "supertest";
import { createApp } from "../src/app";

describe("tasks-api", () => {
  it("GET /health responde ok", async () => {
    const res = await request(createApp()).get("/health");
    expect(res.status).toBe(200);
    expect(res.body.status).toBe("ok");
  });

  it("GET /tasks responde ok", async () => {
    const res = await request(createApp()).get("/tasks");
    expect(res.status).toBe(200);
    expect(res.body.length).toBe(0);
  });
  

  it("crea, lista, actualiza y borra una tarea", async () => {
    const app = createApp();

    const created = await request(app).post("/tasks").send({ title: "Aprender git rebase" });
    expect(created.status).toBe(201);
    expect(created.body).toMatchObject({ id: 1, title: "Aprender git rebase", done: false });

    const list = await request(app).get("/tasks");
    expect(list.body).toHaveLength(1);

    const updated = await request(app).patch("/tasks/1").send({ done: true });
    expect(updated.body.done).toBe(true);

    expect((await request(app).delete("/tasks/1")).status).toBe(204);
    expect((await request(app).get("/tasks/1")).status).toBe(404);
  });

  it("rechaza una tarea sin título", async () => {
    const res = await request(createApp()).post("/tasks").send({});
    expect(res.status).toBe(400);
  });
});
