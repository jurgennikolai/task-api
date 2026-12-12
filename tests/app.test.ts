import { describe, it, expect } from "vitest";
import request from "supertest";
import { createApp } from "../src/app";

describe("tasks-api", () => {
  it("GET /health responde ok", async () => {
    const res = await request(createApp()).get("/health");
    expect(res.status).toBe(200);
    expect(res.body.status).toBe("ok");
  });

  it("GET /ready responde ready", async () => {
    const res = await request(createApp()).get("/ready");
    expect(res.status).toBe(200);
  });

  it("crea, lista, actualiza y borra una tarea", async () => {
    const app = createApp();

    const created = await request(app).post("/tasks").send({ title: "Aprender Docker" });
    expect(created.status).toBe(201);
    expect(created.body).toMatchObject({ id: 1, title: "Aprender Docker", done: false });

    expect((await request(app).get("/tasks")).body).toHaveLength(1);

    const updated = await request(app).patch("/tasks/1").send({ done: true });
    expect(updated.body.done).toBe(true);

    expect((await request(app).delete("/tasks/1")).status).toBe(204);
    expect((await request(app).get("/tasks/1")).status).toBe(404);
  });

  it("filtra tareas por estado", async () => {
    const app = createApp();
    await request(app).post("/tasks").send({ title: "pendiente" });
    await request(app).post("/tasks").send({ title: "hecha" });
    await request(app).patch("/tasks/2").send({ done: true });

    const res = await request(app).get("/tasks?done=true");
    expect(res.body).toHaveLength(1);
    expect(res.body[0].title).toBe("hecha");
  });

  it("rechaza una tarea sin título", async () => {
    const res = await request(createApp()).post("/tasks").send({});
    expect(res.status).toBe(400);
  });

  it("rechaza un título de más de 100 caracteres", async () => {
    const res = await request(createApp()).post("/tasks").send({ title: "x".repeat(101) });
    expect(res.status).toBe(400);
  });
});
