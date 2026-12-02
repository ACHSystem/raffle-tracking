# AGENTS.md

## Contexto del proyecto

Raffle Tracking es un monorepo full-stack para gestionar rifas y registrar los pagos/ventas de sus tickets. La interfaz se diseña **mobile-first** y el acceso será con usuario y contraseña. Los montos de referencia se manejan en **USD** y **BS (bolívares)**.

Alcance implementado en el frontend (con datos mock locales):

- Registro de pago: comprador, vendedor, datos de pago y modalidad, teléfono y cédula del vendedor, cantidad y número(s) de ticket.
- Listado de tickets vendidos y resumen por moneda.
- Generación de ticket con vista previa provisional y código de barras.
- Verificación de pagos pendientes.
- Registro público por QR: el comprador solo llena nombre, cédula y teléfono.
- Login demo con usuario/contraseña (`admin` / `admin`).

Estado actual: el backend solo tiene el CRUD de `Raffle` y `GET /api/health`. El frontend nuevo funciona con `localStorage`; no hay autenticación real ni persistencia de tickets/pagos en la API. No asumir que el backend ya soporta estos módulos.

## Comandos (desde la raíz)

- `pnpm install`
- `pnpm dev` — Turbo: shared en watch + web en `5173` + API en `3000`.
- `pnpm build` | `pnpm lint` | `pnpm check-types` | `pnpm format`
- `pnpm db:migrate` | `db:seed` | `db:studio` | `db:generate` (delegan en `apps/api`).
- Un solo paquete: `pnpm --filter @raffle-tracking/api dev`, etc.
- Un archivo: `pnpm --filter @raffle-tracking/web exec oxlint src/pages/raffles-page.tsx`; en la API agrega `--type-aware`.
- No hay runner de tests configurado. Verifica con `pnpm lint` + `pnpm check-types`.

Antes de correr la API o la base: copia `apps/api/.env.example` a `apps/api/.env`, define `DATABASE_URL` de Neon y ejecuta `pnpm db:migrate`. Sin eso la API falla al arrancar.

## Frontend demo (sin backend)

- Login hardcodeado `admin` / `admin`; la sesión vive en `localStorage` con la clave `medcom-auth`. No es seguridad real.
- Tickets y solicitudes viven en Zustand + `persist` con la clave `medcom-tickets`; los datos iniciales están en `src/features/tickets/tickets.mock.ts`.
- `/registro` recibe vendedor, monto, modalidad y cantidad por query params generados en `QrDialog` (`buildRegistrationUrl`). El comprador solo completa nombre, cédula y teléfono.
- El store escucha el evento `storage` para sincronizar pestañas del mismo navegador. Entre dispositivos no hay sincronización; eso requiere API.
- Para conectar el backend, reemplaza los stores mock por llamadas HTTP y mueve los contratos de tickets a `packages/shared` si pasan a ser compartidos.

## Arquitectura

- `apps/web`: SPA React 19 + Vite + Tailwind 4 + shadcn/ui. Rutas en `src/router.tsx` (`/login`, `/registro`, `/`, `/verificacion`, `/tickets`, `/rifas`), layout mobile-first en `src/components/layout/app-layout.tsx` y navegación inferior en `bottom-nav.tsx`.
- `apps/api`: NestJS ESM con prefijo global `/api`, validación Zod y Prisma 7 sobre PostgreSQL (Neon).
- `packages/shared`: única fuente de contratos del dominio: esquemas Zod + tipos.

## Reglas que suelen romperse

- Cambiar `packages/shared` exige rebuild (`pnpm --filter @raffle-tracking/shared build`) salvo que `pnpm dev` esté corriendo su watcher. Web y API importan `dist`, no `src`.
- Validación backend: define o extiende esquemas Zod en `packages/shared` y úsalos en Nest con `@Body({ schema })` / `@Param('id', { schema })` (`StandardSchemaValidationPipe`). No agregues DTOs con class-validator. El frontend de rifas reutiliza esos esquemas con `zodResolver`.
- Los formularios mock de tickets usan `src/features/tickets/tickets.schema.ts` y sus tipos locales; si se conectan a la API, muévelos a `packages/shared`.
- La API es ESM/NodeNext: los imports relativos llevan extensión `.js` (`./raffles.service.js`). En web usa el alias `@/` y `import type` por `verbatimModuleSyntax`.
- Prisma: el cliente se genera en `apps/api/src/generated/prisma` (ignorado por git). Importa desde ahí (`.../generated/prisma/client.js`), no desde `@prisma/client`, y nunca edites lo generado. Se regenera antes de `dev`, `build` y `check-types`.
- La CLI de Prisma usa `DIRECT_URL ?? DATABASE_URL`; el runtime de Nest solo `DATABASE_URL`. Con Neon pooled, define ambas.
- Fechas: Prisma devuelve `Date`; los servicios deben serializar a ISO string para cumplir los tipos de `shared`. `drawDate` con `YYYY-MM-DD` se guarda a mediodía UTC para no correr el día por zona horaria.
- Nuevos endpoints: respeta el prefijo `/api`, agrega los schemas en `shared` y actualiza el cliente/estado de web.

## Convenciones

- UI y mensajes en español. Las pantallas nuevas usan fechas `es-VE`; la vista legacy de rifas conserva sus formateadores `es-CO`.
- Las pantallas nuevas usan USD y BS con `formatMoney(value, 'USD' | 'BS')` de `src/lib/format.ts`. La vista legacy de rifas todavía usa `formatCurrency` (COP); no asumas que todo el frontend ya migró de moneda.
- Cédula y teléfono se editan con `CedulaField` / `PhoneField` (`src/features/tickets/person-fields.tsx`) y se guardan como `V-12.345.678` y `0414 (555) 0199`. La lógica de parseo/formato y validación vive en `person-format.ts`; no dupliques máscaras en los formularios.
- Archivos en kebab-case y exports nombrados. Componentes shadcn en `apps/web/src/components/ui`; agrega más con `pnpm dlx shadcn@latest add <componente>` desde `apps/web`.
- Flujo de datos web: `features/<dominio>/*.api.ts` → store Zustand → página/componente. Cliente axios único en `src/lib/api.ts` (base `/api`, proxy de Vite al puerto 3000).
- Estilos con Tailwind y tokens de `index.css`; Tailwind 4 no usa archivo de configuración.
- El shell (`app-layout.tsx`) es mobile-first con ancho máximo `max-w-md`, header vino, barra inferior fija y `pb-32` para no tapar contenido. Mantén ese patrón en pantallas nuevas.
- El seed (`apps/api/prisma/seed.ts`) es idempotente con `upsert`.
- El alcance funcional completo está documentado en `README.md`; mantén ambos archivos sincronizados.
