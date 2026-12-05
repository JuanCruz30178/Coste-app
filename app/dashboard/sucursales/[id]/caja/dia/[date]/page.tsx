import { notFound } from "next/navigation";
import { requireOwnerSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { CajaDayView } from "@/components/CajaDayView";

export default async function SucursalCajaDayPage(props: PageProps<"/dashboard/sucursales/[id]/caja/dia/[date]">) {
  const { id, date } = await props.params;
  const session = await requireOwnerSession();

  const sucursal = await prisma.sucursal.findFirst({ where: { id, userId: session.businessId } });
  if (!sucursal) notFound();

  return (
    <CajaDayView
      userId={session.businessId}
      dateKey={date}
      sucursalId={id}
      basePath={`/dashboard/sucursales/${id}/caja`}
    />
  );
}
