import express, { NextFunction, Request, Response } from "express";
import { TaskRepository } from "./repository";
import { MemoryTaskRepository } from "./memory-repository";

const MAX_TITLE_LENGTH = 100;

// Express 4 no captura errores de funciones async: este envoltorio los pasa al manejador de errores.
const handle =
  (fn: (req: Request, res: Response) => Promise<unknown>) => (req: Request, res: Response, next: NextFunction) =>
    fn(req, res).catch(next);

export function createApp(repo: TaskRepository = new MemoryTaskRepository()) {
  const app = express();
  app.use(express.json());

  // Liveness: ¿el proceso está vivo? No depende de la base de datos.
  app.get("/health", (_req, res) => {
    res.json({ status: "ok", uptime: process.uptime() });
  });

  // Readiness: ¿puede atender tráfico? Comprueba la base de datos.
  app.get(
    "/ready",
    handle(async (_req, res) => {
      try {
        await repo.ping();
        res.json({ status: "ready" });
      } catch {
        res.status(503).json({ status: "not ready" });
      }
    }),
  );

  app.get(
    "/tasks",
    handle(async (req, res) => {
      const { done } = req.query;
      const filter = done === "true" || done === "false" ? { done: done === "true" } : {};
      res.json(await repo.list(filter));
    }),
  );

  app.get(
    "/tasks/:id",
    handle(async (req, res) => {
      const task = await repo.get(Number(req.params.id));
      if (!task) return res.status(404).json({ error: "Tarea no encontrada" });
      res.json(task);
    }),
  );

  app.post(
    "/tasks",
    handle(async (req, res) => {
      const title = req.body?.title;
      if (typeof title !== "string" || title.trim() === "") {
        return res.status(400).json({ error: "El campo 'title' es obligatorio" });
      }
      if (title.trim().length > MAX_TITLE_LENGTH) {
        return res.status(400).json({ error: `El título no puede superar ${MAX_TITLE_LENGTH} caracteres` });
      }
      res.status(201).json(await repo.create(title.trim()));
    }),
  );

  app.patch(
    "/tasks/:id",
    handle(async (req, res) => {
      const { title, done } = req.body ?? {};
      const task = await repo.update(Number(req.params.id), {
        ...(typeof title === "string" && { title }),
        ...(typeof done === "boolean" && { done }),
      });
      if (!task) return res.status(404).json({ error: "Tarea no encontrada" });
      res.json(task);
    }),
  );

  app.delete(
    "/tasks/:id",
    handle(async (req, res) => {
      if (!(await repo.remove(Number(req.params.id)))) {
        return res.status(404).json({ error: "Tarea no encontrada" });
      }
      res.status(204).send();
    }),
  );

  // Manejador de errores: registra el detalle en el log y no lo expone al cliente.
  app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
    console.error(err);
    res.status(500).json({ error: "Error interno" });
  });

  return app;
}
