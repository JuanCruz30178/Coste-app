import Link from "next/link";
import { requireSession } from "@/lib/auth";
import { logoutAction } from "@/app/actions/auth";

export default async function EmpleadosLayout({ children }: LayoutProps<"/empleados">) {
  const session = await requireSession();

  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-line bg-surface">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-6 py-4">
          <Link href="/empleados" className="font-display text-xl text-ink">
            Coste<span className="gradient-text">App</span>
          </Link>
          <nav className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
            <Link href="/empleados/crear-orden" className="font-medium text-brand hover:text-brand-2">
              Crear orden
            </Link>
            <Link href="/empleados/productos" className="text-ink-2 hover:text-ink">
              Productos
            </Link>
            <Link href="/empleados/pedidos" className="text-ink-2 hover:text-ink">
              Pedidos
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
