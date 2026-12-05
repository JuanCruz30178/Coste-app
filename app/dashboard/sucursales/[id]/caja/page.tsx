import { notFound } from "next/navigation";
import { requireOwnerSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { CajaOverview } from "@/components/CajaOverview";

export default async function SucursalCajaPage(props: PageProps<"/dashboard/sucursales/[id]/caja">) {
  const { id } = await props.params;
  const session = await requireOwnerSession();

  const sucursal = await prisma.sucursal.findFirst({ where: { id, userId: session.businessId } });
  if (!sucursal) notFound();

  return (
    <CajaOverview
      userId={session.businessId}
      sucursalId={id}
      basePath={`/dashboard/sucursales/${id}/caja`}
      title={`Caja de ${sucursal.name}`}
      backLink={{ href: "/dashboard/sucursales", label: "Sucursales" }}
    />
  );
}
