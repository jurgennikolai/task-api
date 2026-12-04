# tasks-api

API de tareas en Node.js + TypeScript. Es el proyecto que va creciendo en el plan DevOps:

| Paso | Tema | Qué se agrega |
|------|------|---------------|
| 1 | Git a fondo | Repo, ramas, PRs, `main` protegida (este paso) |
| 2 | Docker y CI/CD | Dockerfile multi-stage, Compose con PostgreSQL, GitHub Actions |
| 3 | Terraform y AWS | Infraestructura como código, state remoto, entornos dev/prod |
| 4 | Kubernetes y observabilidad | Manifests, Helm, Prometheus y Grafana |

## Requisitos

- Node.js 20 o superior
- Git 2.40 o superior

## Uso

```bash
npm install
npm run dev        # servidor con recarga en http://localhost:3000
npm test           # tests con Vitest + Supertest
npm run build      # compila a dist/
npm start          # ejecuta la versión compilada
```

## Endpoints

| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | `/health` | Estado del servicio |
| GET | `/tasks` | Lista de tareas |
| GET | `/tasks/:id` | Una tarea |
| GET | `/ready` | Indica si la app puede atender (revisa la base de datos) |
| POST | `/tasks` | Crea una tarea `{ "title": "..." }` |
| PATCH | `/tasks/:id` | Actualiza `{ "title"?: "...", "done"?: true }` |
| DELETE | `/tasks/:id` | Borra una tarea |

```bash
curl -X POST localhost:3000/tasks -H 'Content-Type: application/json' -d '{"title":"Aprender rebase"}'
```

## Guía del Paso 1

Ver [docs/paso-1-git.md](docs/paso-1-git.md).
