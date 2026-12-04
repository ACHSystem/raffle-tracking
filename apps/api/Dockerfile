# syntax=docker/dockerfile:1

# API de Raffle Tracking (NestJS) para Dokploy.
#
# IMPORTANTE: el contexto de build debe ser la RAÍZ del monorepo, porque
# @raffle-tracking/shared se compila antes que la API y Nest necesita el
# pnpm-lock.yaml del workspace.
#
#   docker build -f apps/api/Dockerfile -t raffle-tracking-api .
#
# En Dokploy:
#   Build Type ............ Dockerfile
#   Build Context Path .... /            (raíz del repo, no apps/api)
#   Dockerfile Path ....... apps/api/Dockerfile
#
# Las migraciones NO se ejecutan acá: el CLI de Prisma es devDependency y las
# corre el equipo contra la base (pnpm db:deploy) antes de desplegar.

ARG NODE_VERSION=22

FROM node:${NODE_VERSION}-bookworm-slim AS base
ENV PNPM_VERSION=11.21.0 \
    NODE_ENV=development
RUN npm install -g pnpm@${PNPM_VERSION} \
 && npm cache clean --force
WORKDIR /app

# Herramientas para compilar módulos nativos (bcrypt) cuando no hay binario
# precompilado para la arquitectura del VPS. No llegan a la imagen final.
FROM base AS toolchain
RUN apt-get update \
 && apt-get install -y --no-install-recommends python3 make g++ \
 && rm -rf /var/lib/apt/lists/*

# Dependencias completas del workspace. Incluye devDependencies: Nest CLI,
# Prisma CLI y tsup son necesarios para compilar shared + api.
FROM toolchain AS deps
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/api/package.json ./apps/api/
COPY apps/web/package.json ./apps/web/
COPY packages/shared/package.json ./packages/shared/
RUN pnpm install --frozen-lockfile

# Compila shared primero y luego la API. `nest build` también compila el
# cliente de Prisma generado en src/generated.
FROM deps AS build
COPY packages/shared ./packages/shared
COPY apps/api ./apps/api
# prisma7.config.ts exige DATABASE_URL incluso para "prisma generate".
# Es un placeholder de build: la URL real se inyecta en runtime desde Dokploy.
ENV DATABASE_URL=postgresql://build:build@localhost:5432/build
RUN pnpm --filter "@raffle-tracking/api..." build

# Solo dependencias de producción de la API y de shared.
FROM toolchain AS prod-deps
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/api/package.json ./apps/api/
COPY apps/web/package.json ./apps/web/
COPY packages/shared/package.json ./packages/shared/
RUN pnpm install --prod --frozen-lockfile --filter "@raffle-tracking/api..."

FROM node:${NODE_VERSION}-bookworm-slim AS runner
ENV NODE_ENV=production \
    PORT=3000
WORKDIR /app

# Se copian a las mismas rutas del build para que los symlinks del store de
# pnpm (node_modules/.pnpm) sigan resolviendo.
COPY --from=prod-deps --chown=node:node /app/node_modules ./node_modules
COPY --from=prod-deps --chown=node:node /app/apps/api/node_modules ./apps/api/node_modules
COPY --from=prod-deps --chown=node:node /app/packages/shared/node_modules ./packages/shared/node_modules

COPY --chown=node:node package.json pnpm-workspace.yaml ./
COPY --chown=node:node apps/api/package.json ./apps/api/package.json
COPY --chown=node:node packages/shared/package.json ./packages/shared/package.json

COPY --from=build --chown=node:node /app/packages/shared/dist ./packages/shared/dist
COPY --from=build --chown=node:node /app/apps/api/dist ./apps/api/dist

# Nota: no se copia apps/api/prisma porque la API no lee el schema en runtime
# (el cliente generado ya viene dentro de dist). Las migraciones se ejecutan
# fuera del contenedor con "pnpm db:deploy".

USER node
EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:'+(process.env.PORT||3000)+'/api/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

CMD ["node", "apps/api/dist/main.js"]
