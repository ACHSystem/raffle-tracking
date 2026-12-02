// Configuración de Prisma 7.10+
// La CLI usa DIRECT_URL (conexión directa) si existe; el runtime de Nest usa
// DATABASE_URL (puede ser la cadena pooled de Neon).
import 'dotenv/config';
import { defineConfig } from 'prisma/config';

const cliUrl = process.env.DIRECT_URL ?? process.env.DATABASE_URL;

if (!cliUrl) {
  throw new Error(
    'Falta DATABASE_URL (o DIRECT_URL) en apps/api/.env. Copia la cadena de conexión de Neon.',
  );
}

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
    seed: 'tsx prisma/seed.ts',
  },
  datasource: {
    url: cliUrl,
  },
});
