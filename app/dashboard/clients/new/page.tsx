import Link from "next/link";
import { createClientAction } from "@/app/actions/clients";
import { ClientForm } from "@/components/ClientForm";

export default function NewClientPage() {
  return (
    <div className="mx-auto max-w-md">
      <Link href="/dashboard/clients" className="text-sm text-ink-3 hover:text-ink">
        ← Clientes
      </Link>
      <h1 className="font-display mt-3 text-2xl text-ink">Nuevo cliente</h1>
      <div className="mt-6 rounded-2xl border border-line bg-surface p-6 shadow-sm">
        <ClientForm action={createClientAction} submitLabel="Crear cliente" />
      </div>
    </div>
  );
}
