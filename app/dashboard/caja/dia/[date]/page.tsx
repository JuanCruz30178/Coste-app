import { requireOwnerSession } from "@/lib/auth";
import { CajaDayView } from "@/components/CajaDayView";

export default async function CajaDayPage(props: PageProps<"/dashboard/caja/dia/[date]">) {
  const { date } = await props.params;
  const session = await requireOwnerSession();

  return <CajaDayView userId={session.businessId} dateKey={date} sucursalId={null} basePath="/dashboard/caja" />;
}
