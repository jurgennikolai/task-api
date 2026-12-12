import { Task, TaskChanges, TaskRepository } from "./repository";

// Guarda las tareas en memoria. Se usa en los tests unitarios y cuando no hay DATABASE_URL.
export class MemoryTaskRepository implements TaskRepository {
  private tasks: Task[] = [];
  private nextId = 1;

  async list(filter: { done?: boolean } = {}) {
    return filter.done === undefined ? this.tasks : this.tasks.filter((t) => t.done === filter.done);
  }

  async get(id: number) {
    return this.tasks.find((t) => t.id === id);
  }

  async create(title: string) {
    const task: Task = { id: this.nextId++, title, done: false, createdAt: new Date().toISOString() };
    this.tasks.push(task);
    return task;
  }

  async update(id: number, changes: TaskChanges) {
    const task = await this.get(id);
    if (task) Object.assign(task, changes);
    return task;
  }

  async remove(id: number) {
    const before = this.tasks.length;
    this.tasks = this.tasks.filter((t) => t.id !== id);
    return this.tasks.length < before;
  }

  async ping() {}
  async close() {}
}
