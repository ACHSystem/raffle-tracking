-- CreateTable
CREATE TABLE "TicketSequence" (
    "raffleId" TEXT NOT NULL,
    "nextNumber" INTEGER NOT NULL DEFAULT 100,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "TicketSequence_pkey" PRIMARY KEY ("raffleId")
);

-- AddForeignKey
ALTER TABLE "TicketSequence" ADD CONSTRAINT "TicketSequence_raffleId_fkey" FOREIGN KEY ("raffleId") REFERENCES "Raffle"("id") ON DELETE CASCADE ON UPDATE CASCADE;
