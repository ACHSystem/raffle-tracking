import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../src/generated/prisma/client.js';

const connectionString = process.env.DIRECT_URL ?? process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error('Falta DATABASE_URL (o DIRECT_URL) para ejecutar el seed.');
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString }),
});

const raffles = [
  {
    id: 'seed_rifa_cafe',
    name: 'Rifa del café',
    description: 'Una caja de café de especialidad para empezar el mes.',
    ticketPrice: 15000,
    drawDate: new Date('2026-12-20T20:00:00.000Z'),
    status: 'ACTIVE' as const,
  },
  {
    id: 'seed_rifa_tech',
    name: 'Rifa tecnológica',
    description: 'Audífonos inalámbricos y accesorios para el escritorio.',
    ticketPrice: 25000,
    drawDate: new Date('2027-01-15T20:00:00.000Z'),
    status: 'DRAFT' as const,
  },
  {
    id: 'seed_rifa_fin_de_anio',
    name: 'Rifa de fin de año',
    description: 'Canasta navideña con productos locales.',
    ticketPrice: 10000,
    drawDate: new Date('2026-12-31T18:00:00.000Z'),
    status: 'FINISHED' as const,
  },
];

async function main(): Promise<void> {
  for (const raffle of raffles) {
    await prisma.raffle.upsert({
      where: { id: raffle.id },
      update: raffle,
      create: raffle,
    });
  }

  console.log(`Seed completado: ${raffles.length} rifas de ejemplo.`);
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
