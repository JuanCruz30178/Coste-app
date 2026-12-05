import { requireSession } from "@/lib/auth";
import { DashboardSidebar, type SidebarNavItem } from "@/components/DashboardSidebar";

const NAV_ITEMS: SidebarNavItem[] = [
  { href: "/empleados/crear-orden", label: "Crear orden", tint: "brand" },
  { href: "/empleados/productos", label: "Productos", tint: "violet" },
  { href: "/empleados/productos/cargar", label: "Escanear producto", tint: "violet" },
  { href: "/empleados/pedidos", label: "Pedidos", tint: "gold" },
];

export default async function EmpleadosLayout({ children }: LayoutProps<"/empleados">) {
  const session = await requireSession();

  return (
    <div className="flex min-h-screen flex-col lg:flex-row">
      <DashboardSidebar logoHref="/empleados" items={NAV_ITEMS} userLabel={session.name || session.email} />
      <main className="mx-auto w-full max-w-4xl flex-1 px-6 py-10">{children}</main>
    </div>
  );
}
