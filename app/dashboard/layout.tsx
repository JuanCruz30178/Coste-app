import Link from "next/link";
import { requireOwnerSession } from "@/lib/auth";
import { logoutAction } from "@/app/actions/auth";

export default async function DashboardLayout({ children }: LayoutProps<"/dashboard">) {
  const session = await requireOwnerSession();

  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-line bg-surface">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-6 py-4">
          <Link href="/dashboard" className="font-display text-xl text-ink">
            Coste<span className="gradient-text">App</span>
          </Link>
          <nav className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
            <Link href="/dashboard/venta-rapida" className="font-medium text-brand hover:text-brand-2">
              Venta rápida
            </Link>
            <Link href="/dashboard/tickets" className="font-medium text-brand hover:text-brand-2">
              Órdenes
            </Link>
            <Link href="/dashboard/pedidos" className="text-ink-2 hover:text-ink">
              Pedidos
            </Link>
            <Link href="/dashboard/stock" className="text-ink-2 hover:text-ink">
              Inventario
            </Link>
            <Link href="/dashboard/clients" className="text-ink-2 hover:text-ink">
              Clientes
            </Link>
            <Link href="/dashboard/caja" className="text-ink-2 hover:text-ink">
              Caja
            </Link>
            <Link href="/dashboard/estadisticas" className="text-ink-2 hover:text-ink">
              Estadísticas
            </Link>
            <Link href="/dashboard" className="text-ink-2 hover:text-ink">
              Mis listas
            </Link>
            <Link href="/dashboard/upload" className="text-ink-2 hover:text-ink">
              Subir lista
            </Link>
            <Link href="/dashboard/empleados" className="text-ink-2 hover:text-ink">
              Empleados
            </Link>
            <span className="hidden text-ink-3 sm:inline">{session.name || session.email}</span>
            <form action={logoutAction}>
              <button type="submit" className="text-ink-2 hover:text-ink">
                Salir
              </button>
            </form>
          </nav>
        </div>
      </header>
      <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-10">{children}</main>
    </div>
  );
}
