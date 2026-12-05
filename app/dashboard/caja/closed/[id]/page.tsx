import { requireOwnerSession } from "@/lib/auth";
import { CajaClosedView } from "@/components/CajaClosedView";

export default async function ClosedSessionPage(props: PageProps<"/dashboard/caja/closed/[id]">) {
  const { id } = await props.params;
  const session = await requireOwnerSession();

  return <CajaClosedView userId={session.businessId} cashSessionId={id} backHref="/dashboard/caja" />;
}
