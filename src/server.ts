import { createApp } from "./app";
import { MemoryTaskRepository } from "./memory-repository";
import { PostgresTaskRepository } from "./postgres-repository";
import { TaskRepository } from "./repository";

async function main() {
  const port = Number(process.env.PORT ?? 3000);
  const databaseUrl = process.env.DATABASE_URL;

  let repo: TaskRepository;
  if (databaseUrl) {
    const pg = new PostgresTaskRepository(databaseUrl);
    await pg.init();
    repo = pg;
    console.log("Usando PostgreSQL");
  } else {
    repo = new MemoryTaskRepository();
    console.log("DATABASE_URL no definida: usando memoria (los datos se pierden al reiniciar)");
  }

  const server = createApp(repo).listen(port, () => {
    console.log(`tasks-api escuchando en http://localhost:${port}`);
  });

  // Apagado ordenado: Docker y Kubernetes envían SIGTERM antes de detener el contenedor.
  // Dejamos de aceptar conexiones, terminamos las que están en curso y cerramos la base de datos.
  const shutdown = (signal: string) => {
    console.log(`${signal} recibido, cerrando...`);
    server.close(async () => {
      await repo.close();
      process.exit(0);
    });
  };
  process.on("SIGTERM", () => shutdown("SIGTERM"));
  process.on("SIGINT", () => shutdown("SIGINT"));
}

main().catch((err) => {
  console.error("No se pudo iniciar la aplicación:", err);
  process.exit(1);
});
