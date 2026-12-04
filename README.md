# Raffle Tracking

Monorepo full-stack para gestionar rifas y registrar los pagos/ventas de sus tickets. El frontend está pensado como web **mobile-first**, los montos de referencia se manejan en **USD** y **BS (bolívares)**, y el frontend y el backend comparten tipos y esquemas de validación.

## Alcance funcional

El sistema centraliza el registro de pagos de tickets de una rifa y su operación desde el navegador, principalmente en móvil. Está compuesto por los siguientes módulos:

- **Autenticación:** inicio de sesión con usuario y contraseña contra la API. La sesión se mantiene con un token JWT.
- **Perfil:** consulta y edición de los datos del usuario autenticado (nombre, apellido, usuario, cédula y teléfono).
- **Registro de pago:** nombre del comprador, datos de pago y modalidad, cantidad de tickets y número(s) de ticket. El vendedor se toma del usuario autenticado y no es editable.
- **Listado de registros:** consulta de los pagos y tickets registrados.
- **Generación de ticket:** emisión del boleto con los datos de la venta, código de barras, impresión y compartición como imagen PNG.
- **Verificación de pago:** validación del estado de un pago o ticket.

> **Rifa única:** el sistema opera con una sola rifa en curso. La API conserva el CRUD de rifas, pero el frontend no permite crear ni eliminar rifas: todas las ventas se asocian a la rifa `ACTIVE` que devuelve `GET /api/raffles/current`.

> **Estado actual:** el login ya se valida contra la API y el perfil se edita en PostgreSQL. La numeración de los tickets la asigna la API (`POST /api/tickets/numbers`), pero las ventas y solicitudes todavía viven en `localStorage` como datos de demostración; la rifa actual se consulta desde la API.

## Stack

| Capa          | Tecnologías                                                                                                                                                          |
| ------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Monorepo      | [Turborepo](https://turbo.build/) + pnpm workspaces                                                                                                                  |
| Frontend      | React 19, Vite 8, TypeScript 6, Tailwind CSS 4, shadcn/ui, React Router 8, Zustand, React Hook Form, Zod, axios, react-icons, qrcode.react, jsbarcode, html-to-image |
| Backend       | NestJS 12 (ESM), validación con esquemas Zod, Prisma 7                                                                                                               |
| Base de datos | PostgreSQL en [Neon](https://neon.tech/)                                                                                                                             |
| Compartido    | `packages/shared` con tipos y esquemas Zod, compilado con tsup                                                                                                       |

## Estructura

```text
raffle-tracking/
├─ apps/
│  ├─ web/                 # SPA React + Vite
│  └─ api/                 # API NestJS + Prisma
├─ packages/
│  └─ shared/              # Contratos de API y esquemas Zod
├─ turbo.json
├─ pnpm-workspace.yaml
└─ package.json
```

## Rutas del frontend

| Ruta            | Acceso    | Descripción                                                  |
| --------------- | --------- | ------------------------------------------------------------ |
| `/login`        | Pública   | Inicio de sesión contra la API con usuario y contraseña.     |
| `/registro`     | Pública   | Formulario del comprador al escanear el QR.                  |
| `/`             | Protegida | Lista de tickets vendidos, rifa en curso y resumen de pagos. |
| `/verificacion` | Protegida | Búsqueda y cambio de estado de pagos.                        |
| `/tickets`      | Protegida | Solicitudes del QR y generación de tickets con vista previa. |
| `/perfil`       | Protegida | Datos del usuario autenticado y edición del perfil.          |

El botón central de la barra inferior abre el QR que lleva a `/registro`. El formulario público pide nombre, cédula y teléfono; el vendedor, monto, modalidad y cantidad vienen precargados desde el QR.

> **Sesión:** el token JWT y los datos básicos del usuario se guardan en `localStorage` con la clave `medcom-auth`. Los tickets y solicitudes siguen en `medcom-tickets`. Un registro hecho en otro dispositivo no llegará al administrador hasta persistir las ventas en la API.

## Requisitos

- Node.js `>= 22.12` (probado con 24.19)
- pnpm `11.x` (probado con 11.21)
- Una base PostgreSQL en Neon

## Puesta en marcha

1. **Instala dependencias**

   ```bash
   pnpm install
   ```

2. **Crea la base en Neon**

   En [neon.tech](https://neon.tech/) crea un proyecto y copia la cadena de conexión. Para desarrollo usa la cadena **Direct connection**; si más adelante usas la cadena pooled (`-pooler`), define también `DIRECT_URL`.

3. **Configura las variables de entorno**

   ```bash
   Copy-Item apps/api/.env.example apps/api/.env
   ```

   Edita `apps/api/.env` y reemplaza `DATABASE_URL` con tu cadena real de Neon. Define también `JWT_SECRET` con un valor propio. La API también lee `PORT` y `CORS_ORIGIN`.

4. **Aplica la migración inicial**

   ```bash
   pnpm db:migrate
   ```

   El repositorio ya incluye `apps/api/prisma/migrations/20261202000000_init`.

5. **Carga datos de ejemplo (opcional)**

   ```bash
   pnpm db:seed
   ```

   El seed es idempotente: puedes ejecutarlo varias veces sin duplicar los datos. Crea los usuarios de ejemplo (`admin / admin`, `vendedor / vendedor`, `cliente / cliente`) y una única rifa activa.

6. **Levanta el monorepo**

   ```bash
   pnpm dev
   ```

   - Web: http://localhost:5173
   - API: http://localhost:3000/api
   - Health: http://localhost:3000/api/health

## Variables de entorno

### `apps/api/.env`

| Variable       | Descripción                                                                     |
| -------------- | ------------------------------------------------------------------------------- |
| `DATABASE_URL` | Cadena de conexión de Neon usada por la API.                                    |
| `DIRECT_URL`   | Opcional. Conexión directa para migraciones cuando `DATABASE_URL` es la pooled. |
| `JWT_SECRET`   | Secreto para firmar los tokens de sesión. Obligatorio en producción.            |
| `PORT`         | Puerto de la API. Por defecto `3000`.                                           |
| `CORS_ORIGIN`  | Orígenes permitidos, separados por coma.                                        |

### `apps/web/.env` (opcional)

| Variable       | Descripción                                                           |
| -------------- | --------------------------------------------------------------------- |
| `VITE_API_URL` | URL base de la API. Por defecto `/api` (proxy de Vite en desarrollo). |

## Scripts

| Comando            | Qué hace                                    |
| ------------------ | ------------------------------------------- |
| `pnpm dev`         | Levanta web, api y el watcher de shared.    |
| `pnpm build`       | Compila shared, web y api.                  |
| `pnpm lint`        | Ejecuta oxlint en todo el workspace.        |
| `pnpm check-types` | Verifica TypeScript en todo el workspace.   |
| `pnpm format`      | Formatea con Prettier.                      |
| `pnpm db:generate` | Regenera Prisma Client.                     |
| `pnpm db:migrate`  | Crea/aplica migraciones en desarrollo.      |
| `pnpm db:deploy`   | Aplica migraciones pendientes (producción). |
| `pnpm db:seed`     | Carga usuarios y la rifa activa de ejemplo. |
| `pnpm db:studio`   | Abre Prisma Studio.                         |

## Endpoints actuales

| Método   | Ruta                   | Descripción                                      |
| -------- | ---------------------- | ------------------------------------------------ |
| `GET`    | `/api/health`          | Estado de la API y de la conexión a la base.     |
| `POST`   | `/api/auth/login`      | Valida credenciales y devuelve el token JWT.     |
| `GET`    | `/api/profile`         | Devuelve el perfil del usuario autenticado.      |
| `PATCH`  | `/api/profile`         | Actualiza el perfil del usuario autenticado.     |
| `GET`    | `/api/raffles/current` | Devuelve la única rifa activa en curso.          |
| `GET`    | `/api/raffles`         | Lista todas las rifas.                           |
| `GET`    | `/api/raffles/:id`     | Obtiene una rifa.                                |
| `POST`   | `/api/raffles`         | Crea una rifa.                                   |
| `PATCH`  | `/api/raffles/:id`     | Actualiza una rifa.                              |
| `DELETE` | `/api/raffles/:id`     | Elimina una rifa.                                |
| `POST`   | `/api/tickets/numbers` | Genera los números de ticket de una rifa activa. |

`GET /api/profile` y `PATCH /api/profile` requieren `Authorization: Bearer <token>`. El token se obtiene con:

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin"}'
```

`POST /api/tickets/numbers` también requiere el token. Recibe `{ "raffleId": "...", "quantity": 2 }` y devuelve los números correlativos de esa rifa: `MED-000100`, `MED-000101`, etc. La secuencia empieza en 100 y se guarda en la tabla `TicketSequence`.

El CRUD de rifas se conserva en la API, pero el frontend solo consume la rifa activa.

Ejemplo de creación:

```bash
curl -X POST http://localhost:3000/api/raffles \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Rifa de prueba",
    "description": "Una rifa creada desde la API",
    "ticketPrice": 10000,
    "drawDate": "2026-12-31",
    "status": "DRAFT"
  }'
```

La validación de entrada se hace con los mismos esquemas Zod de `packages/shared` mediante `StandardSchemaValidationPipe` de NestJS.

## Modelo de datos actual

```prisma
enum RaffleStatus {
  DRAFT
  ACTIVE
  FINISHED
}

model Raffle {
  id          String
  name        String
  description String?
  ticketPrice Int
  drawDate    DateTime
  status      RaffleStatus
  createdAt   DateTime
  updatedAt   DateTime
}
```

El modelo actual guarda un único `ticketPrice` entero, sin campo de moneda. El alcance del proyecto requiere operar con **USD** y **BS**; al implementar pagos y tickets habrá que definir cómo se representa la moneda de cada monto.

## Notas de configuración

- **Prisma 7**: el cliente se genera en `apps/api/src/generated/prisma` (ignorado por git). `prisma7.config.ts` carga `.env` y usa `DIRECT_URL` para la CLI si existe.
- **Neon + migraciones**: si `DATABASE_URL` usa el host pooled, las migraciones deben ejecutarse contra el host directo. Por eso el config prioriza `DIRECT_URL`.
- **Prisma Client**: se regenera automáticamente antes de `dev`, `build` y `check-types`.
- **TypeScript 6**: fijado para mantener compatibilidad con Nest CLI 12 y Vite 8.
- **shadcn/ui**: los componentes viven en `apps/web/src/components/ui`; añade más con `pnpm dlx shadcn@latest add <componente>` desde `apps/web`.

## Solución de problemas

- **`P1001` / no conecta**: revisa que la cadena de Neon tenga `sslmode=require`, que el proyecto no esté pausado y que hayas ejecutado `pnpm db:migrate`.
- **`DATABASE_URL no está definida`**: copia `apps/api/.env.example` a `apps/api/.env`.
- **Cambios en `schema.prisma`**: ejecuta `pnpm db:migrate`; si la CLI pide nombre, usa `pnpm --filter @raffle-tracking/api exec prisma migrate dev --name mi_cambio`.
- **Build scripts bloqueados por pnpm**: `pnpm-workspace.yaml` ya aprueba `prisma`, `@prisma/engines`, `esbuild` y `@tailwindcss/oxide`.

## Despliegue

El frontend vive en Vercel y la API en un VPS con Dokploy. Son deploys independientes del mismo repo.

### Frontend (Vercel)

| Ajuste                     | Valor                                                          |
| -------------------------- | -------------------------------------------------------------- |
| Framework Preset           | Vite                                                           |
| Root Directory             | `apps/web`                                                     |
| Include files outside Root | Activado (necesita `packages/shared` y el lockfile de la raíz) |
| Build Command              | `cd ../.. && pnpm --filter "@raffle-tracking/web..." build`    |
| Output Directory           | `dist`                                                         |
| Node.js Version            | 22.x                                                           |

- Variable de entorno (`Production` y `Preview`): `VITE_API_URL=https://api.tudominio.com/api` (con `/api`, sin barra final). Es **build-time**: hay que redeployar al cambiarla.
- `apps/web/vercel.json` reescribe todas las rutas a `index.html` (React Router). Sin eso, `/registro` o `/perfil` dan 404 al entrar directo.
- El dominio de Vercel debe estar en `CORS_ORIGIN` de la API; el backend hace coincidencia exacta y no admite wildcards.

### API (Dokploy)

- `apps/api/Dockerfile` multi-stage. El **contexto de build es la raíz del repo** (`docker build -f apps/api/Dockerfile .`), no `apps/api`.
- En Dokploy: Build Type `Dockerfile`, Build Context Path `/`, Dockerfile Path `apps/api/Dockerfile`, puerto `3000`, healthcheck `GET /api/health`, dominio con HTTPS.
- Variables: `DATABASE_URL`, `DIRECT_URL` (opcional, si `DATABASE_URL` es la cadena pooled), `JWT_SECRET`, `CORS_ORIGIN`, `PORT` (opcional).
- La imagen no ejecuta migraciones: se corren antes del deploy con `pnpm db:deploy` contra la base. El seed es opcional (`pnpm db:seed`).
- `.dockerignore` en la raíz excluye `node_modules`, `dist`, `.env*` y el cliente de Prisma generado.
