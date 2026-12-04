import { requireSession } from "@/lib/auth";
import { listPedidos } from "@/lib/pedidos";
import { PedidoForm } from "@/components/PedidoForm";
import { PedidoBoard } from "@/components/PedidoBoard";

export default async function PedidosEmpleadoPage() {
  const session = await requireSession();
  const pedidos = await listPedidos(session.businessId);

  return (
    <div>
      <h1 className="font-display text-3xl text-ink">Pedidos</h1>
      <p className="mt-1 text-sm text-ink-3">
        Encargos de clientes con fecha de entrega. Los que están cerca de vencer aparecen marcados.
      </p>

      <div className="mt-6 rounded-2xl border border-line bg-surface p-5">
        <PedidoForm />
      </div>

      <div className="mt-8">
        <PedidoBoard
          pedidos={pedidos.map((p) => ({
            id: p.id,
            customerName: p.customerName,
            description: p.description,
            dueDate: p.dueDate.toISOString(),
            status: p.status,
            createdByName: p.createdByName,
          }))}
        />
      </div>
    </div>
  );
}
