import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import bcrypt from 'bcrypt';
import { PrismaClient } from '../src/generated/prisma/client.js';

const connectionString = process.env.DIRECT_URL ?? process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error('Falta DATABASE_URL (o DIRECT_URL) para ejecutar el seed.');
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString }),
});

const SALT_ROUNDS = 10;

const users = [
  {
    id: 'seed_user_admin',
    firstName: 'Administrador',
    lastName: 'General',
    username: 'admin',
    password: 'admin',
    identify: 'V-00.000.001',
    phone: '0414 (555) 0001',
    role: 'ADMIN' as const,
  },
  {
    id: 'seed_user_seller',
    firstName: 'María',
    lastName: 'Rodríguez',
    username: 'vendedor',
    password: 'vendedor',
    identify: 'V-18.456.789',
    phone: '0414 (555) 0199',
    role: 'SELLER' as const,
  },
  {
    id: 'seed_user_client',
    firstName: 'Ana',
    lastName: 'Torres',
    username: 'cliente',
    password: 'cliente',
    identify: 'V-19.876.543',
    phone: '0414 (555) 0123',
    role: 'CLIENT' as const,
  },
];

const raffles = [
  {
    id: 'seed_rifa_cafe',
    name: 'Rifa del café',
    description: 'Una caja de café de especialidad para empezar el mes.',
    ticketPrice: 15000,
    drawDate: new Date('2026-12-20T20:00:00.000Z'),
    status: 'ACTIVE' as const,
  },
];

const sale = {
  id: 'seed_sale_001',
  raffleId: 'seed_rifa_cafe',
  sellerId: 'seed_user_seller',
  clientId: 'seed_user_client',
  quantity: 2,
  amount: 30000,
  currency: 'BS' as const,
  paymentMethod: 'MOBILE_PAYMENT' as const,
  purchasedAt: new Date('2026-12-01T15:30:00.000Z'),
};

const ticketNumbers = ['MED-000001', 'MED-000002'];

const payment = {
  id: 'seed_payment_001',
  saleId: sale.id,
  payerFirstName: 'Ana',
  payerLastName: 'Torres',
  payerIdentify: 'V-19.876.543',
  payerPhone: '0414 (555) 0123',
  bank: 'Banesco',
  method: 'MOBILE_PAYMENT' as const,
  status: 'PENDING' as const,
  amount: 30000,
  currency: 'BS' as const,
  reference: '000123456',
  paidAt: new Date('2026-12-01T15:30:00.000Z'),
};

async function main(): Promise<void> {
  for (const user of users) {
    const { id, password, ...data } = user;
    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

    await prisma.user.upsert({
      where: { id },
      update: { ...data, passwordHash },
      create: { id, ...data, passwordHash },
    });
  }

  for (const raffle of raffles) {
    await prisma.raffle.upsert({
      where: { id: raffle.id },
      update: raffle,
      create: raffle,
    });
  }

  const { id: saleId, ...saleData } = sale;

  await prisma.ticketSale.upsert({
    where: { id: saleId },
    update: saleData,
    create: sale,
  });

  for (const number of ticketNumbers) {
    await prisma.ticketNumber.upsert({
      where: { raffleId_number: { raffleId: sale.raffleId, number } },
      update: { saleId },
      create: { saleId, raffleId: sale.raffleId, number },
    });
  }

  const { saleId: paymentSaleId, ...paymentData } = payment;

  await prisma.payment.upsert({
    where: { saleId: paymentSaleId },
    update: paymentData,
    create: payment,
  });

  console.log(
    `Seed completado: ${users.length} usuarios, ${raffles.length} rifas, 1 venta y 1 pago de ejemplo.`,
  );
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
