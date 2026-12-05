import Link from "next/link";
import { requireOwnerSession } from "@/lib/auth";
import { listSucursales } from "@/lib/sucursales";
import { deleteSucursalAction } from "@/app/actions/sucursales";
import { formatDate } from "@/lib/format";
import { primaryButtonClass } from "@/lib/ui";
import { SucursalForm } from "@/components/SucursalForm";

export default async function SucursalesPage() {
  const session = await requireOwnerSession();
  const sucursales = await listSucursales(session.businessId);

  return (
    <div>
      <h1 className="font-display text-3xl text-ink">Sucursales</h1>
      <p className="mt-1 text-sm text-ink-3">
        Creá una sucursal por cada local. Asigná empleados a cada una desde Empleados, y mirá sus
        órdenes y cerrá caja por separado en cada sucursal.
      </p>

      <div className="mt-6 max-w-lg rounded-2xl border border-line bg-surface p-5">
        <SucursalForm />
      </div>

      <h2 className="font-display mt-8 text-xl text-ink">Tus sucursales</h2>
      {sucursales.length === 0 ? (
        <p className="mt-3 text-sm text-ink-3">Todavía no creaste ninguna sucursal.</p>
      ) : (
        <div className="mt-3 space-y-4">
          {sucursales.map((s) => (
            <div key={s.id} className="rounded-2xl border border-line bg-surface p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-display text-lg text-ink">{s.name}</h3>
                  <p className="text-xs text-ink-3">Creada el {formatDate(s.createdAt)}</p>
                </div>
                <div className="flex items-center gap-3">
                  <Link href={`/dashboard/sucursales/${s.id}/caja`} className={`${primaryButtonClass} w-auto px-4`}>
                    Ver caja
                  </Link>
                  <form
                    action={async () => {
                      "use server";
                      await deleteSucursalAction(s.id);
                    }}
                  >
                    <button type="submit" className="text-sm text-loss hover:underline">
                      Eliminar
                    </button>
                  </form>
                </div>
              </div>

              <p className="mt-3 text-sm font-medium text-ink-2">Empleados ({s.employees.length})</p>
              {s.employees.length === 0 ? (
                <p className="mt-1 text-sm text-ink-3">Nadie asignado todavía. Hacelo desde Empleados.</p>
              ) : (
                <ul className="mt-1 space-y-0.5 text-sm text-ink-2">
                  {s.employees.map((e) => (
                    <li key={e.id}>
                      {e.name} · {e.username}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
