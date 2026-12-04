# AGENTS.md

## Contexto del proyecto

Raffle Tracking es un monorepo full-stack para gestionar rifas y registrar los pagos/ventas de sus tickets. La interfaz se diseña **mobile-first** y el acceso será con usuario y contraseña. Los montos de referencia se manejan en **USD** y **BS (bolívares)**.

Alcance implementado:

- Login real contra la API con token JWT (`POST /api/auth/login`).
- Perfil del usuario autenticado: consulta y edición de nombre, apellido, usuario, cédula y teléfono (`/perfil`).
- Registro de pago: comprador, datos de pago y modalidad, cantidad y número(s) de ticket. El vendedor se toma del usuario autenticado y no se edita en el formulario.
- Listado de tickets vendidos y resumen por moneda.
- Generación de ticket con boleto imprimible y compartible como imagen PNG, con código de barras. La numeración la asigna la API (`POST /api/tickets/numbers`) desde `MED-000100`.
- Verificación de pagos pendientes.
- Registro público por QR: el comprador solo llena nombre, cédula y teléfono.
- Rifa única: el frontend consume `GET /api/raffles/current` y asocia cada venta a esa rifa. El CRUD de rifas queda solo en la API.

Estado actual: el backend ya tiene autenticación JWT, perfil y el CRUD de `Raffle`. Los tickets y solicitudes del flujo de venta todavía viven en `localStorage`; la rifa actual y el perfil sí se consultan en la API. No asumir que ya existe persistencia de tickets/pagos en la API.

## Comandos (desde la raíz)

- `pnpm install`
- `pnpm dev` — Turbo: shared en watch + web en `5173` + API en `3000`.
- `pnpm build` | `pnpm lint` | `pnpm check-types` | `pnpm format`
- `pnpm db:migrate` | `db:seed` | `db:studio` | `db:generate` (delegan en `apps/api`).
- Un solo paquete: `pnpm --filter @raffle-tracking/api dev`, etc.
- Un archivo: `pnpm --filter @raffle-tracking/web exec oxlint src/pages/profile-page.tsx`; en la API agrega `--type-aware`.
- No hay runner de tests configurado. Verifica con `pnpm lint` + `pnpm check-types`.

Antes de correr la API o la base: copia `apps/api/.env.example` a `apps/api/.env`, define `DATABASE_URL` de Neon, define `JWT_SECRET` y ejecuta `pnpm db:migrate`. Sin `DATABASE_URL` la API falla al arrancar; sin `JWT_SECRET` usa un secreto de desarrollo.

## Sesión, perfil y datos locales

- El login llama a `POST /api/auth/login`; el token y el usuario se guardan en `localStorage` con la clave `medcom-auth` (Zustand `persist`, versión 2). El hook `src/features/auth/auth-token.ts` expone el token al interceptor de axios.
- `src/lib/api.ts` agrega `Authorization: Bearer <token>` en cada request. Ante un `401` fuera del login limpia la sesión y redirige a `/login`.
- El backend valida el token con `CurrentUserInterceptor` (`apps/api/src/auth/current-user.interceptor.ts`) y adjunta el usuario al request. `GET/PATCH /api/profile` lo usan a través de `@CurrentUser()`.
- Tickets y solicitudes viven en Zustand + `persist` con la clave `medcom-tickets`; los datos iniciales están en `src/features/tickets/tickets.mock.ts`. Cada ticket nuevo guarda el `raffleId` de la rifa actual.
- `/registro` recibe vendedor, monto, modalidad y cantidad por query params generados en `QrDialog` (`buildRegistrationUrl`). El comprador solo completa nombre, cédula y teléfono.
- El store de tickets escucha el evento `storage` para sincronizar pestañas del mismo navegador. Entre dispositivos no hay sincronización; eso requiere API.
- La rifa actual se carga con `GET /api/raffles/current` en `src/features/raffles/raffles.store.ts`. Si no hay rifa `ACTIVE`, la generación de tickets queda bloqueada.

## Arquitectura

- `apps/web`: SPA React 19 + Vite + Tailwind 4 + shadcn/ui. Rutas en `src/router.tsx` (`/login`, `/registro`, `/`, `/verificacion`, `/tickets`, `/perfil`), layout mobile-first en `src/components/layout/app-layout.tsx` y navegación inferior en `bottom-nav.tsx`.
- El boleto vive en `features/tickets/ticket-preview.tsx` (un componente por número de ticket); la exportación PNG usa `html-to-image` en `ticket-share.ts` y la impresión se define en `index.css` con `@media print`.
- Los números de ticket los asigna la API en `tickets.service.ts` usando la tabla `TicketSequence` (una secuencia por rifa, inicia en 100). El frontend los pide al guardar la venta con `features/tickets/tickets.api.ts`.
- `apps/api`: NestJS ESM con prefijo global `/api`, validación Zod y Prisma 7 sobre PostgreSQL (Neon). Módulos `auth`, `profile`, `raffles`, `tickets` y `health`.
- `packages/shared`: única fuente de contratos del dominio: esquemas Zod + tipos.

## Despliegue

- Frontend: Vercel con Root Directory `apps/web`, build `pnpm --filter "@raffle-tracking/web..." build` (compila `shared` antes) y `apps/web/vercel.json` para el fallback SPA. `VITE_API_URL` apunta a la API con prefijo `/api`.
- API: `apps/api/Dockerfile` para Dokploy con **contexto de build en la raíz del repo**; las migraciones se corren fuera del contenedor (`pnpm db:deploy`). Detalle en `README.md`.

## Reglas que suelen romperse

- Cambiar `packages/shared` exige rebuild (`pnpm --filter @raffle-tracking/shared build`) salvo que `pnpm dev` esté corriendo su watcher. Web y API importan `dist`, no `src`.
- Validación backend: define o extiende esquemas Zod en `packages/shared` y úsalos en Nest con `@Body({ schema })` / `@Param('id', { schema })` (`StandardSchemaValidationPipe`). No agregues DTOs con class-validator. El frontend de perfil y la rifa actual reutilizan esos esquemas con `zodResolver`.
- Los números de ticket no se generan en el frontend ni se piden al usuario: los reserva la API con `POST /api/tickets/numbers` dentro de una secuencia por rifa. No insertes números manualmente en `localStorage` ni dupliques el formato `MED-000000`.
- Endpoints privados: usa `@UseInterceptors(CurrentUserInterceptor)` y `@CurrentUser()` para obtener el usuario del token. No leas el header manualmente en cada controlador.
- Los formularios mock de tickets usan `src/features/tickets/tickets.schema.ts` y sus tipos locales; si se conectan a la API, muévelos a `packages/shared`.
- La API es ESM/NodeNext: los imports relativos llevan extensión `.js` (`./raffles.service.js`). En web usa el alias `@/` y `import type` por `verbatimModuleSyntax`.
- Prisma: el cliente se genera en `apps/api/src/generated/prisma` (ignorado por git). Importa desde ahí (`.../generated/prisma/client.js`), no desde `@prisma/client`, y nunca edites lo generado. Se regenera antes de `dev`, `build` y `check-types`.
- La CLI de Prisma usa `DIRECT_URL ?? DATABASE_URL`; el runtime de Nest solo `DATABASE_URL`. Con Neon pooled, define ambas.
- Fechas: Prisma devuelve `Date`; los servicios deben serializar a ISO string para cumplir los tipos de `shared`. `drawDate` con `YYYY-MM-DD` se guarda a mediodía UTC para no correr el día por zona horaria.
- Nuevos endpoints: respeta el prefijo `/api`, agrega los schemas en `shared` y actualiza el cliente/estado de web.

## Convenciones

- UI y mensajes en español. Las pantallas usan fechas `es-VE`; el formateador `formatDate` ya usa esa configuración.
- Las pantallas nuevas usan USD y BS con `formatMoney(value, 'USD' | 'BS')` de `src/lib/format.ts`. La rifa actual conserva `ticketPrice` como entero de referencia; no asumas su moneda.
- Cédula y teléfono se editan con `CedulaField` / `PhoneField` (`src/features/tickets/person-fields.tsx`) y se guardan como `V-12.345.678` y `0414 (555) 0199`. La lógica de parseo/formato y validación vive en `person-format.ts`; no dupliques máscaras en los formularios.
- Archivos en kebab-case y exports nombrados. Componentes shadcn en `apps/web/src/components/ui`; agrega más con `pnpm dlx shadcn@latest add <componente>` desde `apps/web`.
- Flujo de datos web: `features/<dominio>/*.api.ts` → store Zustand → página/componente. Cliente axios único en `src/lib/api.ts` (base `/api`, proxy de Vite al puerto 3000).
- Estilos con Tailwind y tokens de `index.css`; Tailwind 4 no usa archivo de configuración.
- El shell (`app-layout.tsx`) es mobile-first con ancho máximo `max-w-md`, header vino, barra inferior fija y `pb-32` para no tapar contenido. Mantén ese patrón en pantallas nuevas.
- El seed (`apps/api/prisma/seed.ts`) es idempotente con `upsert`. Crea los usuarios de ejemplo y una única rifa activa.
- El alcance funcional completo está documentado en `README.md`; mantén ambos archivos sincronizados.
