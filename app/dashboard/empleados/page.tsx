import { requireOwnerSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { formatDate } from "@/lib/format";
import { EmployeeForm } from "@/components/EmployeeForm";
import { ResetEmployeePasswordButton } from "@/components/ResetEmployeePasswordButton";
import { deleteEmployeeAction } from "@/app/actions/auth";

export default async function EmployeesPage() {
  const session = await requireOwnerSession();

  const employees = await prisma.user.findMany({
    where: { ownerId: session.userId, role: "employee" },
    orderBy: { createdAt: "asc" },
  });

  return (
    <div>
      <h1 className="font-display text-3xl text-ink">Empleados</h1>
      <p className="mt-1 text-sm text-ink-3">
        Creá un acceso para cada empleado. Entran a su propio panel con Crear orden, Productos y Pedidos —
        no ven Caja, Proveedores ni Estadísticas.
      </p>

      <div className="mt-6 max-w-md rounded-2xl border border-line bg-surface p-5">
        <EmployeeForm />
      </div>

      <h2 className="font-display mt-8 text-xl text-ink">Accesos creados</h2>
      {employees.length === 0 ? (
        <p className="mt-3 text-sm text-ink-3">Todavía no creaste ningún acceso de empleado.</p>
      ) : (
        <div className="mt-3 overflow-hidden rounded-2xl border border-line bg-surface">
          <table className="w-full text-left text-sm">
            <thead className="bg-paper-2 text-xs uppercase tracking-wide text-ink-3">
              <tr>
                <th className="px-5 py-3 font-medium">Nombre</th>
                <th className="px-5 py-3 font-medium">Email</th>
                <th className="px-5 py-3 font-medium">Desde</th>
                <th className="px-5 py-3"></th>
                <th className="px-5 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line-soft">
              {employees.map((e) => (
                <tr key={e.id}>
                  <td className="px-5 py-3 text-ink">{e.name}</td>
                  <td className="px-5 py-3 text-ink-2">{e.email}</td>
                  <td className="px-5 py-3 text-ink-3 tabular-nums">{formatDate(e.createdAt)}</td>
                  <td className="px-5 py-3">
                    <ResetEmployeePasswordButton employeeId={e.id} />
                  </td>
                  <td className="px-5 py-3 text-right">
                    <form
                      action={async () => {
                        "use server";
                        await deleteEmployeeAction(e.id);
                      }}
                    >
                      <button type="submit" className="text-sm text-loss hover:underline">
                        Eliminar
                      </button>
                    </form>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
