import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import request from "supertest";
import { Pool } from "pg";
import { createApp } from "../../src/app";
import { PostgresTaskRepository } from "../../src/postgres-repository";

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  throw new Error("Los tests de integración necesitan DATABASE_URL (por ejemplo, con docker compose up -d db)");
}

const repo = new PostgresTaskRepository(databaseUrl);
const admin = new Pool({ connectionString: databaseUrl });
const app = createApp(repo);

beforeAll(async () => {
  await repo.init();
});

// Cada test empieza con la tabla vacía: los tests no deben depender unos de otros.
beforeEach(async () => {
  await admin.query("TRUNCATE tasks RESTART IDENTITY");
});

afterAll(async () => {
  await repo.close();
  await admin.end();
});

describe("tasks-api con PostgreSQL real", () => {
  it("/ready responde ready cuando la base está disponible", async () => {
    const res = await request(app).get("/ready");
    expect(res.status).toBe(200);
  });

  it("guarda la tarea en la base de datos", async () => {
    await request(app).post("/tasks").send({ title: "persistida" }).expect(201);

    const { rows } = await admin.query("SELECT title, done FROM tasks");
    expect(rows).toEqual([{ title: "persistida", done: false }]);
  });

  it("filtra, actualiza y borra contra la base", async () => {
    await request(app).post("/tasks").send({ title: "uno" });
    await request(app).post("/tasks").send({ title: "dos" });
    await request(app).patch("/tasks/2").send({ done: true }).expect(200);

    const done = await request(app).get("/tasks?done=true");
    expect(done.body.map((t: { title: string }) => t.title)).toEqual(["dos"]);

    await request(app).delete("/tasks/1").expect(204);
    await request(app).get("/tasks/1").expect(404);
  });

  it("PATCH sin campos no borra el título", async () => {
    await request(app).post("/tasks").send({ title: "intacta" });
    const res = await request(app).patch("/tasks/1").send({});
    expect(res.body.title).toBe("intacta");
  });
});
