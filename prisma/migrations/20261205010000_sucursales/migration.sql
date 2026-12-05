-- CreateTable
CREATE TABLE "Sucursal" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Sucursal_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Sucursal_userId_idx" ON "Sucursal"("userId");

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "sucursalId" TEXT;

-- CreateIndex
CREATE INDEX "User_sucursalId_idx" ON "User"("sucursalId");

-- AlterTable
ALTER TABLE "CashSession" ADD COLUMN     "sucursalId" TEXT;

-- CreateIndex
CREATE INDEX "CashSession_userId_sucursalId_status_idx" ON "CashSession"("userId", "sucursalId", "status");

-- AlterTable
ALTER TABLE "Ticket" ADD COLUMN     "sucursalId" TEXT;

-- CreateIndex
CREATE INDEX "Ticket_userId_sucursalId_createdAt_idx" ON "Ticket"("userId", "sucursalId", "createdAt");

-- AddForeignKey
ALTER TABLE "Sucursal" ADD CONSTRAINT "Sucursal_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "User" ADD CONSTRAINT "User_sucursalId_fkey" FOREIGN KEY ("sucursalId") REFERENCES "Sucursal"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CashSession" ADD CONSTRAINT "CashSession_sucursalId_fkey" FOREIGN KEY ("sucursalId") REFERENCES "Sucursal"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Ticket" ADD CONSTRAINT "Ticket_sucursalId_fkey" FOREIGN KEY ("sucursalId") REFERENCES "Sucursal"("id") ON DELETE SET NULL ON UPDATE CASCADE;
