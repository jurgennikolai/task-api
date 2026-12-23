# ---------- Etapa 1: build ----------
# Imagen con todo lo necesario para compilar (incluye devDependencies como TypeScript).
FROM node:22-alpine AS build
WORKDIR /app

# Primero solo los archivos de dependencias: si no cambian, Docker reutiliza esta capa
# y no vuelve a ejecutar npm ci (builds mucho más rápidos).
COPY package.json package-lock.json ./
RUN npm ci

# Luego el código fuente, que cambia seguido.
COPY tsconfig.json ./
COPY src ./src
RUN npm run build \
 && npm prune --omit=dev

# ---------- Etapa 2: runtime ----------
# Imagen final: solo lo necesario para ejecutar. Sin TypeScript, sin tests, sin código fuente.
FROM node:22-alpine AS runtime
ENV NODE_ENV=production
WORKDIR /app

RUN apk upgrade --no-cache \
 && rm -rf /usr/local/lib/node_modules/npm /usr/local/lib/node_modules/corepack \
           /usr/local/bin/npm /usr/local/bin/npx /usr/local/bin/corepack
# Endurecimiento (hardening), detectado con Trivy en la Sesión 7:
# - apk upgrade: aplica parches de seguridad de Alpine publicados después de la imagen base.
# - Borrar npm y corepack: la app no los necesita para correr, y traen sus propias
#   dependencias con vulnerabilidades. Menos software = menos superficie de ataque.
RUN rm -rf /usr/local/lib/node_modules/npm /usr/local/lib/node_modules/corepack \
           /usr/local/bin/npm /usr/local/bin/npx /usr/local/bin/corepack

COPY --from=build --chown=node:node /app/package.json ./
COPY --from=build --chown=node:node /app/node_modules ./node_modules
COPY --from=build --chown=node:node /app/dist ./dist

# No ejecutar como root: si alguien explota una vulnerabilidad, tiene menos permisos.
USER node

EXPOSE 3000

# Docker revisa cada 10 s si la app responde. El estado aparece en "docker ps".
HEALTHCHECK --interval=10s --timeout=3s --start-period=5s --retries=3 \
  CMD node -e "fetch('http://localhost:3000/health').then(r => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"

# Forma "exec" (con corchetes): node es el proceso principal y recibe SIGTERM directamente.
CMD ["node", "dist/server.js"]
