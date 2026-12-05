import Link from "next/link";
import { notFound } from "next/navigation";
import { requireOwnerSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { updateClientAction } from "@/app/actions/clients";
import { ClientForm } from "@/components/ClientForm";

export default async function EditClientPage(props: PageProps<"/dashboard/clients/[id]/edit">) {
  const { id } = await props.params;
  const session = await requireOwnerSession();

  const client = await prisma.client.findFirst({ where: { id, userId: session.businessId } });
  if (!client) notFound();

  return (
    <div className="mx-auto max-w-md">
      <Link href={`/dashboard/clients/${client.id}`} className="text-sm text-ink-3 hover:text-ink">
        ← {client.name}
      </Link>
      <h1 className="font-display mt-3 text-2xl text-ink">Editar proveedor</h1>
      <div className="mt-6 rounded-2xl border border-line bg-surface p-6 shadow-sm">
        <ClientForm
          action={updateClientAction}
          submitLabel="Guardar cambios"
          clientId={client.id}
          defaultValues={{
            name: client.name,
            phone: client.phone ?? "",
            email: client.email ?? "",
            notes: client.notes ?? "",
          }}
        />
      </div>
    </div>
  );
}
