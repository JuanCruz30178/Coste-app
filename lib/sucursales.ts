import { prisma } from "@/lib/db";

export type SucursalResult = { ok: true } | { ok: false; error: string };

export async function listSucursales(userId: string) {
  return prisma.sucursal.findMany({
    where: { userId },
    orderBy: { createdAt: "asc" },
    include: { employees: { select: { id: true, name: true, username: true } } },
  });
}

export async function createSucursal(userId: string, name: string): Promise<SucursalResult> {
  if (!name.trim()) return { ok: false, error: "Ingresá un nombre para la sucursal." };
  await prisma.sucursal.create({ data: { userId, name: name.trim() } });
  return { ok: true };
}

export async function deleteSucursal(userId: string, id: string): Promise<SucursalResult> {
  const sucursal = await prisma.sucursal.findFirst({ where: { id, userId } });
  if (!sucursal) return { ok: false, error: "Sucursal no encontrada." };
  await prisma.sucursal.delete({ where: { id } });
  return { ok: true };
}

export async function assignEmployeeToSucursal(
  ownerId: string,
  employeeId: string,
  sucursalId: string | null,
): Promise<SucursalResult> {
  const employee = await prisma.user.findFirst({ where: { id: employeeId, ownerId, role: "employee" } });
  if (!employee) return { ok: false, error: "Empleado no encontrado." };

  if (sucursalId) {
    const sucursal = await prisma.sucursal.findFirst({ where: { id: sucursalId, userId: ownerId } });
    if (!sucursal) return { ok: false, error: "Sucursal no encontrada." };
  }

  await prisma.user.update({ where: { id: employeeId }, data: { sucursalId } });
  return { ok: true };
}
