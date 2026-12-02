# AGENTS.md

## Contexto del proyecto

Raffle Tracking es un monorepo full-stack para gestionar rifas y registrar los pagos/ventas de sus tickets. La interfaz se diseña **mobile-first** y el acceso será con usuario y contraseña. Los montos de referencia se manejan en **USD** y **BS (bolívares)**.

Alcance objetivo (aún **no implementado**):

- Registro de pago: nombre del comprador, vendedor, datos de pago y modalidad, teléfono y cédula del vendedor, cantidad de tickets y número(s) de ticket.
- Listado de registros de pagos/tickets.
- Generación de ticket con una plantilla que el usuario entregará más adelante; no inventar el diseño.
- Verificación de pago.
- Inicio de sesión con usuario y contraseña.

Estado actual: solo existe el CRUD de `Raffle` y `GET /api/health`. No hay auth, vendedores, tickets, pagos, comprobantes ni verificación. No asumir que esos módulos existen.

## Comandos (desde la raíz)

- `pnpm install`
- `pnpm dev` — Turbo: shared en watch + web en `5173` + API en `3000`.
- `pnpm build` | `pnpm lint` | `pnpm check-types` | `pnpm format`
- `pnpm db:migrate` | `db:seed` | `db:studio` | `db:generate` (delegan en `apps/api`).
- Un solo paquete: `pnpm --filter @raffle-tracking/api dev`, etc.
- Un archivo: `pnpm --filter @raffle-tracking/web exec oxlint src/pages/raffles-page.tsx`; en la API agrega `--type-aware`.
- No hay runner de tests configurado. Verifica con `pnpm lint` + `pnpm check-types`.

Antes de correr la API o la base: copia `apps/api/.env.example` a `apps/api/.env`, define `DATABASE_URL` de Neon y ejecuta `pnpm db:migrate`. Sin eso la API falla al arrancar.

## Arquitectura

- `apps/web`: SPA React 19 + Vite + Tailwind 4 + shadcn/ui. Rutas en `src/router.tsx` (`/`, `/rifas`), layout en `src/components/layout/app-layout.tsx`.
- `apps/api`: NestJS ESM con prefijo global `/api`, validación Zod y Prisma 7 sobre PostgreSQL (Neon).
- `packages/shared`: única fuente de contratos del dominio: esquemas Zod + tipos.

## Reglas que suelen romperse

- Cambiar `packages/shared` exige rebuild (`pnpm --filter @raffle-tracking/shared build`) salvo que `pnpm dev` esté corriendo su watcher. Web y API importan `dist`, no `src`.
- Validación: define o extiende esquemas Zod en `packages/shared` y úsalos en Nest con `@Body({ schema })` / `@Param('id', { schema })` (`StandardSchemaValidationPipe`). No agregues DTOs con class-validator. El frontend reutiliza los mismos esquemas con `zodResolver`.
- La API es ESM/NodeNext: los imports relativos llevan extensión `.js` (`./raffles.service.js`). En web usa el alias `@/` y `import type` por `verbatimModuleSyntax`.
- Prisma: el cliente se genera en `apps/api/src/generated/prisma` (ignorado por git). Importa desde ahí (`.../generated/prisma/client.js`), no desde `@prisma/client`, y nunca edites lo generado. Se regenera antes de `dev`, `build` y `check-types`.
- La CLI de Prisma usa `DIRECT_URL ?? DATABASE_URL`; el runtime de Nest solo `DATABASE_URL`. Con Neon pooled, define ambas.
- Fechas: Prisma devuelve `Date`; los servicios deben serializar a ISO string para cumplir los tipos de `shared`. `drawDate` con `YYYY-MM-DD` se guarda a mediodía UTC para no correr el día por zona horaria.
- Nuevos endpoints: respeta el prefijo `/api`, agrega los schemas en `shared` y actualiza el cliente/estado de web.

## Convenciones

- UI y mensajes en español; fechas `es-CO`.
- Monedas objetivo: USD y BS (bolívares). La UI actual todavía formatea COP (`apps/web/src/lib/format.ts`) y el formulario rotula COP; al tocar precios/pagos hay que migrar al esquema de monedas del proyecto y no asumir COP.
- Archivos en kebab-case y exports nombrados. Componentes shadcn en `apps/web/src/components/ui`; agrega más con `pnpm dlx shadcn@latest add <componente>` desde `apps/web`.
- Flujo de datos web: `features/<dominio>/*.api.ts` → store Zustand → página/componente. Cliente axios único en `src/lib/api.ts` (base `/api`, proxy de Vite al puerto 3000).
- Estilos con Tailwind y tokens de `index.css`; Tailwind 4 no usa archivo de configuración.
- El shell actual (`app-layout.tsx`) todavía es de escritorio; cualquier pantalla nueva debe diseñarse mobile-first.
- El seed (`apps/api/prisma/seed.ts`) es idempotente con `upsert`.
- El alcance funcional completo está documentado en `README.md`; mantén ambos archivos sincronizados.
