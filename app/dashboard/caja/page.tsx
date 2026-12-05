import { requireOwnerSession } from "@/lib/auth";
import { CajaOverview } from "@/components/CajaOverview";

export default async function CajaPage() {
  const session = await requireOwnerSession();

  return <CajaOverview userId={session.businessId} sucursalId={null} basePath="/dashboard/caja" title="Caja" />;
}
