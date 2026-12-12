export interface Task {
  id: number;
  title: string;
  done: boolean;
  createdAt: string;
}

export type TaskChanges = Partial<Pick<Task, "title" | "done">>;

// Contrato que cumple cualquier forma de guardar tareas.
// La app solo conoce esta interfaz, no sabe si detrás hay memoria o PostgreSQL.
export interface TaskRepository {
  list(filter?: { done?: boolean }): Promise<Task[]>;
  get(id: number): Promise<Task | undefined>;
  create(title: string): Promise<Task>;
  update(id: number, changes: TaskChanges): Promise<Task | undefined>;
  remove(id: number): Promise<boolean>;
  /** Comprueba que el almacenamiento responde. Lo usa el endpoint /ready. */
  ping(): Promise<void>;
  close(): Promise<void>;
}
