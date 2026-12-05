import { notFound } from "next/navigation";
import { requireOwnerSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { CajaClosedView } from "@/components/CajaClosedView";

export default async function SucursalCajaClosedPage(
  props: PageProps<"/dashboard/sucursales/[id]/caja/closed/[sessionId]">,
) {
  const { id, sessionId } = await props.params;
  const session = await requireOwnerSession();

  const sucursal = await prisma.sucursal.findFirst({ where: { id, userId: session.businessId } });
  if (!sucursal) notFound();

  return (
    <CajaClosedView
      userId={session.businessId}
      cashSessionId={sessionId}
      backHref={`/dashboard/sucursales/${id}/caja`}
    />
  );
}
