import { Pool } from "pg";
import { Task, TaskChanges, TaskRepository } from "./repository";

interface TaskRow {
  id: number;
  title: string;
  done: boolean;
  created_at: Date;
}

const toTask = (row: TaskRow): Task => ({
  id: row.id,
  title: row.title,
  done: row.done,
  createdAt: row.created_at.toISOString(),
});

export class PostgresTaskRepository implements TaskRepository {
  private pool: Pool;

  constructor(connectionString: string) {
    // connectionTimeoutMillis: si la base no responde en 3 s, falla rápido (y /ready devuelve 503).
    this.pool = new Pool({ connectionString, connectionTimeoutMillis: 3000 });
    // Sin este listener, si PostgreSQL se cae, el error de una conexión inactiva tumba todo el proceso.
    this.pool.on("error", (err) => console.error("Error en conexión inactiva de PostgreSQL:", err.message));
  }

  // Crea la tabla si no existe. En proyectos grandes esto lo hace una herramienta
  // de migraciones (node-pg-migrate, Prisma, Flyway), pero la idea es la misma.
  async init() {
    await this.pool.query(`
      CREATE TABLE IF NOT EXISTS tasks (
        id         SERIAL PRIMARY KEY,
        title      TEXT        NOT NULL,
        done       BOOLEAN     NOT NULL DEFAULT false,
        created_at TIMESTAMPTZ NOT NULL DEFAULT now()
      )
    `);
  }

  async list(filter: { done?: boolean } = {}) {
    const { rows } =
      filter.done === undefined
        ? await this.pool.query<TaskRow>("SELECT * FROM tasks ORDER BY id")
        : await this.pool.query<TaskRow>("SELECT * FROM tasks WHERE done = $1 ORDER BY id", [filter.done]);
    return rows.map(toTask);
  }

  async get(id: number) {
    const { rows } = await this.pool.query<TaskRow>("SELECT * FROM tasks WHERE id = $1", [id]);
    return rows[0] ? toTask(rows[0]) : undefined;
  }

  async create(title: string) {
    const { rows } = await this.pool.query<TaskRow>("INSERT INTO tasks (title) VALUES ($1) RETURNING *", [title]);
    return toTask(rows[0]);
  }

  async update(id: number, changes: TaskChanges) {
    const { rows } = await this.pool.query<TaskRow>(
      `UPDATE tasks
          SET title = COALESCE($2, title),
              done  = COALESCE($3, done)
        WHERE id = $1
        RETURNING *`,
      [id, changes.title ?? null, changes.done ?? null],
    );
    return rows[0] ? toTask(rows[0]) : undefined;
  }

  async remove(id: number) {
    const result = await this.pool.query("DELETE FROM tasks WHERE id = $1", [id]);
    return (result.rowCount ?? 0) > 0;
  }

  async ping() {
    await this.pool.query("SELECT 1");
  }

  async close() {
    await this.pool.end();
  }
}
