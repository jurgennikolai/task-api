export interface Task {
  id: number;
  title: string;
  done: boolean;
  createdAt: string;
}

// Nuevo comentario
// Almacenamiento en memoria. En el Paso 2 lo cambiamos por PostgreSQL con Docker Compose.
export class TaskStore {
  private tasks: Task[] = [];
  private nextId = 1;

  list(): Task[] {
    return this.tasks;
  }

  get(id: number): Task | undefined {
    return this.tasks.find((t) => t.id === id);
  }

  create(title: string): Task {
    const task: Task = { id: this.nextId++, title, done: false, createdAt: new Date().toISOString() };
    this.tasks.push(task);
    return task;
  }

  update(id: number, changes: Partial<Pick<Task, "title" | "done">>): Task | undefined {
    const task = this.get(id);
    if (!task) return undefined;
    Object.assign(task, changes);
    return task;
  }

  remove(id: number): boolean {
    const before = this.tasks.length;
    this.tasks = this.tasks.filter((t) => t.id !== id);
    return this.tasks.length < before;
  }

  cuatro(){
    const myconst = "Hola"
  }
}
