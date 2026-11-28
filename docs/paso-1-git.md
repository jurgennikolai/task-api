# Paso 1: Git a fondo

**Duración:** 10 sesiones de 1 hora (2 semanas a ritmo tranquilo).
**Meta:** poder explicar *qué pasa por dentro* cuando ejecutas un comando, no solo memorizarlo. Eso es lo que buscan en entrevistas como la de Globant.

---

## 0. Los conceptos que lo explican todo

Lee esto primero. Casi todas las preguntas de entrevista salen de aquí.

### Las tres áreas

```
 Working directory  --git add-->  Staging area (index)  --git commit-->  Repositorio (.git)
   (tus archivos)                 (lo que irá en el                       (historial de
                                   próximo commit)                          commits)
```

- `git status` te dice en qué área está cada cambio.
- `git diff` compara working vs staging. `git diff --staged` compara staging vs último commit.

### Un commit es una foto, no un "cambio"

Cada commit guarda una foto completa del proyecto (de forma eficiente), un autor, un mensaje y **un puntero a su commit padre**. El historial es una cadena de fotos enlazadas. Cada commit se identifica por un hash SHA.

### Una rama es solo un puntero

Una rama (`main`, `feature/x`) es un archivo pequeño que contiene el hash de un commit. Crear una rama es instantáneo porque solo crea ese puntero. Cuando haces commit, el puntero de la rama actual avanza.

### HEAD

`HEAD` apunta a la rama en la que estás (y por lo tanto a su último commit). "Detached HEAD" significa que HEAD apunta directo a un commit y no a una rama: los commits que hagas ahí se pueden perder si no creas una rama.

### Local vs remoto

`origin/main` es la copia local de lo que tenía `main` en GitHub la última vez que hiciste `fetch`. `git fetch` descarga sin tocar tu trabajo. `git pull` = `fetch` + `merge` (o `rebase` si lo configuras).

---

## Sesión 1: Configuración y primer commit

```bash
git config --global user.name "Jurgen ..."
git config --global user.email "tu-email"
git config --global init.defaultBranch main
git config --global pull.rebase true        # pull hace rebase en vez de merge
git config --global core.editor "code --wait"  # o nano / vim
git config --list
```

1. Copia la carpeta `tasks-api` a tu máquina y entra en ella.
2. `git init`, luego `git status`. Observa que todo está "untracked".
3. Revisa `.gitignore`: ¿por qué no subimos `node_modules/`, `dist/` ni `.env`?
4. Primer commit en dos partes, para practicar el staging:
   ```bash
   git add package.json package-lock.json tsconfig.json .gitignore
   git commit -m "chore: configuración inicial del proyecto"
   git add .
   git commit -m "feat: API de tareas con tests"
   ```
5. `git log --oneline --graph --all` (créale un alias: `git config --global alias.lg "log --oneline --graph --all --decorate"`).

**Commits convencionales** (los usaremos en todo el proyecto): `feat:`, `fix:`, `docs:`, `chore:`, `refactor:`, `test:`, `ci:`. Más adelante permiten generar changelogs y versiones automáticas.

---

## Sesión 2: GitHub como en un equipo real

1. Crea un repo vacío `tasks-api` en GitHub (sin README, ya tienes uno).
2. Conéctalo y sube:
   ```bash
   git remote add origin git@github.com:TU_USUARIO/tasks-api.git
   git remote -v
   git push -u origin main
   ```
   Si no tienes llave SSH: `ssh-keygen -t ed25519` y agrégala en GitHub > Settings > SSH keys.
3. **Protege `main`**: Settings > Branches > Add rule (o Rulesets): exigir Pull Request antes de merge y no permitir force push. A partir de aquí **nunca** haces commit directo en `main`.
4. Prueba que funciona: haz un commit en `main` e intenta `git push`. Debe ser rechazado. Deshaz ese commit con `git reset --hard origin/main` (lo explicamos en la sesión 6).

---

## Sesión 3: Ramas y Pull Requests (GitHub Flow)

Tarea: agregar un endpoint `GET /tasks?done=true` que filtre tareas.

```bash
git switch -c feature/filtrar-tareas      # crea la rama y cambia a ella
# ...edita src/app.ts y agrega un test en tests/app.test.ts...
npm test
git add -p                                 # agrega por partes, revisando cada cambio
git commit -m "feat: filtrar tareas por estado"
git push -u origin feature/filtrar-tareas
```

Abre el PR en GitHub, revisa el diff tú mismo como si fueras otra persona, y haz merge con **"Squash and merge"**. Luego:

```bash
git switch main
git pull
git branch -d feature/filtrar-tareas
git fetch --prune                          # limpia referencias a ramas remotas borradas
```

**Para explicar en entrevista:** diferencias entre "Create a merge commit", "Squash and merge" y "Rebase and merge" en GitHub.

---

## Sesión 4: Conflictos de merge (provocados a propósito)

```bash
git switch -c rama-a
# cambia el mensaje de /health a "status: healthy" en src/app.ts
git commit -am "feat: mensaje healthy"
git switch main
git switch -c rama-b
# cambia la MISMA línea a "status: up"
git commit -am "feat: mensaje up"
git merge rama-a                           # ¡conflicto!
```

1. Lee `git status`. Abre el archivo y estudia los marcadores `<<<<<<<`, `=======`, `>>>>>>>`.
2. Resuelve, luego `git add src/app.ts` y `git commit`.
3. Repite el ejercicio y esta vez aborta con `git merge --abort`.

**Para explicar:** ¿qué es un *fast-forward merge* y cuándo Git crea un *merge commit*? (Pista: `git merge --no-ff`.)

---

## Sesión 5: Rebase, y rebase interactivo

**Rebase** toma tus commits y los "vuelve a aplicar" encima de otra base, creando commits **nuevos** (con nuevos hashes). Resultado: historial lineal.

```bash
git switch -c feature/validar-titulo
# haz 3 commits pequeños, uno con un mensaje feo tipo "wip" o "arreglo"
git switch main
# simula que otro compañero subió algo: haz un commit en main (local, solo para practicar)
git switch feature/validar-titulo
git rebase main                            # tus 3 commits ahora van después del de main
git lg
```

Rebase interactivo para limpiar antes del PR:

```bash
git rebase -i HEAD~3
# cambia "pick" por "squash" (s) o "fixup" (f) para unir commits,
# "reword" (r) para cambiar mensajes, o reordena las líneas
```

**Regla de oro:** nunca hagas rebase de commits que ya compartiste en una rama que otros usan. Si tu rama de feature ya está en GitHub y solo la usas tú, puedes subirla con `git push --force-with-lease` (nunca `--force` a secas: `--force-with-lease` se niega si alguien más subió algo).

**Para explicar:** `merge` vs `rebase`, ventajas y riesgos de cada uno.

---

## Sesión 6: Deshacer cosas (la pregunta más común)

| Situación | Comando | ¿Reescribe historia? |
|-----------|---------|---------------------|
| Saqué un archivo de staging | `git restore --staged archivo` | No |
| Descartar cambios no commiteados en un archivo | `git restore archivo` | No (pero pierdes el cambio) |
| Cambiar el mensaje o agregar algo al último commit | `git commit --amend` | Sí |
| Deshacer commits locales, conservar cambios en staging | `git reset --soft HEAD~1` | Sí |
| Deshacer commits locales, conservar cambios sin stage | `git reset HEAD~1` (`--mixed`, por defecto) | Sí |
| Deshacer commits y **borrar** los cambios | `git reset --hard HEAD~1` | Sí |
| Deshacer un commit **ya subido** a una rama compartida | `git revert <hash>` | No: crea un commit nuevo inverso |

Ejercicio: haz 3 commits de prueba y prueba `reset --soft`, `--mixed` y `--hard`, revisando `git status` después de cada uno. Luego en una rama haz un commit, súbelo y deshazlo con `revert` mediante un PR.

**Para explicar:** ¿por qué en `main` se usa `revert` y no `reset`?

---

## Sesión 7: Stash y cherry-pick

**Stash** guarda temporalmente cambios sin commitear:

```bash
# estás a mitad de algo y te piden un fix urgente
git stash push -m "a medio hacer: paginación"
git switch -c fix/urgente
# ...arreglas, commit, push, PR...
git switch feature/paginacion
git stash list
git stash pop                              # recupera y borra del stash (apply lo conserva)
```

**Cherry-pick** copia un commit específico a tu rama actual:

```bash
git switch -c release/0.1 main
git cherry-pick <hash-del-fix>             # trae solo ese fix, no toda la rama
```

Caso real: aplicar un hotfix que se hizo en `main` también a una rama de release.

---

## Sesión 8: Reflog, tu red de seguridad

`git reflog` registra **cada** movimiento de HEAD, incluso los que "borraste".

```bash
git switch -c experimento
# haz 2 commits
git switch main
git branch -D experimento                  # ¡la borraste con commits sin mergear!
git reflog                                 # busca el hash del último commit de experimento
git branch experimento <hash>              # rescatada
```

Repite con un `git reset --hard HEAD~2` y recupera los commits con `git reset --hard <hash>` sacado del reflog.

**Para explicar:** "¿Se puede recuperar un commit después de un reset --hard?" Sí, con reflog (mientras no pasen ~90 días y no se ejecute `git gc`).

---

## Sesión 9: Tags, versiones y releases

Versionado semántico `MAYOR.MENOR.PARCHE`: cambios incompatibles, nuevas funciones, correcciones.

```bash
git tag -a v0.1.0 -m "Primera versión: CRUD de tareas"
git push origin v0.1.0
git tag                                    # listar
git show v0.1.0
```

En GitHub crea un Release desde ese tag con notas generadas automáticamente. En el Paso 2 el pipeline construirá la imagen Docker con la versión del tag.

**Para explicar:** tag ligero vs anotado.

---

## Sesión 10: Investigar el historial y repaso

```bash
git log --oneline -- src/app.ts            # commits que tocaron un archivo
git log -S "health" --oneline              # commits que agregaron o quitaron ese texto
git blame src/app.ts                       # quién cambió cada línea
git show <hash>                            # detalle de un commit
```

**Bisect** (búsqueda binaria de un bug):

```bash
# introduce un bug a propósito en un commit, luego haz 4 o 5 commits más
git bisect start
git bisect bad                             # el commit actual tiene el bug
git bisect good v0.1.0                     # esta versión estaba bien
# Git te mueve a commits intermedios: prueba y marca good o bad
git bisect run npm test                    # o automatízalo con los tests
git bisect reset
```

Cierra el día respondiendo en voz alta las preguntas de abajo, como si estuvieras en la entrevista.

---

## Preguntas de entrevista para practicar

1. ¿Qué diferencia hay entre `git fetch` y `git pull`?
2. Explica working directory, staging area y repositorio.
3. ¿Qué es realmente una rama en Git? ¿Y HEAD?
4. `merge` vs `rebase`: ¿cuándo usarías cada uno?
5. `reset --soft`, `--mixed` y `--hard`: ¿qué hace cada uno?
6. `reset` vs `revert`: ¿cuál usarías en una rama compartida y por qué?
7. ¿Cómo resuelves un conflicto de merge?
8. ¿Qué es un fast-forward?
9. ¿Para qué sirven `stash` y `cherry-pick`? Da un caso real.
10. Borraste una rama con commits sin mergear. ¿Cómo la recuperas?
11. ¿Por qué `--force-with-lease` y no `--force`?
12. Describe una estrategia de ramas: GitHub Flow vs Git Flow vs trunk-based. ¿Cuál prefieres para CI/CD y por qué?
13. ¿Qué es squash y por qué se usa al hacer merge de un PR?
14. ¿Cómo encontrarías el commit que introdujo un bug?

---

## Checklist de "terminado"

- [ ] Repo `tasks-api` en GitHub con `main` protegida (PR obligatorio, sin force push)
- [ ] Al menos 3 PRs mergeados con commits convencionales
- [ ] Endpoint de filtro (`?done=true`) agregado vía PR con su test
- [ ] Resolviste un conflicto y abortaste otro
- [ ] Limpiaste una rama con `rebase -i` antes de su PR
- [ ] Usaste `revert` en un PR para deshacer algo ya mergeado
- [ ] Rescataste una rama borrada con `reflog`
- [ ] Release `v0.1.0` publicado en GitHub
- [ ] Puedes responder las 14 preguntas sin mirar

Cuando lo tengas, avísame y pasamos al **Paso 2: Docker y CI/CD**, donde agregamos PostgreSQL con Docker Compose y un pipeline de GitHub Actions sobre este mismo repo.
