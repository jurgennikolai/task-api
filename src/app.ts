import express, { Request, Response } from "express";
import { TaskStore } from "./tasks";

export function createApp(store = new TaskStore()) {
  const app = express();
  app.use(express.json());

  // Health check: lo usarán Docker, el pipeline de CI y las probes de Kubernetes.
  app.get("/health", (_req: Request, res: Response) => {
    res.json({ status: "ok", uptime: process.uptime() });
  });

  app.get("/tasks", (req, res) => {
    const { done } = req.query;
    if (done === "true" || done === "false") {
      return res.json(store.list().filter((t) => t.done === (done === "true")));
    }
    res.json(store.list());
  });


  app.get("/tasks/:id", (req, res) => {
    const task = store.get(Number(req.params.id));
    if (!task) return res.status(404).json({ error: "Tarea no encontrada" });
    res.json(task);
  });

  app.post("/tasks", (req, res) => {
    const title = req.body?.title;
    if (typeof title !== "string" || title.trim() === "") {
      return res.status(400).json({ error: "El campo 'title' es obligatorio" });
    }
    res.status(201).json(store.create(title.trim()));
  });

  app.patch("/tasks/:id", (req, res) => {
    const { title, done } = req.body ?? {};
    const task = store.update(Number(req.params.id), {
      ...(typeof title === "string" && { title }),
      ...(typeof done === "boolean" && { done }),
    });
    if (!task) return res.status(404).json({ error: "Tarea no encontrada" });
    res.json(task);
  });

  app.delete("/tasks/:id", (req, res) => {
    if (!store.remove(Number(req.params.id))) {
      return res.status(404).json({ error: "Tarea no encontrada" });
    }
    res.status(204).send();
  });

  return app;
}
