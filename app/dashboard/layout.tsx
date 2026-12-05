import { requireOwnerSession } from "@/lib/auth";
import { DashboardSidebar, type SidebarNavItem } from "@/components/DashboardSidebar";

const NAV_ITEMS: SidebarNavItem[] = [
  { href: "/dashboard/venta-rapida", label: "Venta rápida", tint: "brand" },
  { href: "/dashboard/tickets", label: "Órdenes", tint: "violet" },
  { href: "/dashboard/pedidos", label: "Pedidos", tint: "gold" },
  { href: "/dashboard/stock", label: "Inventario", tint: "brand" },
  { href: "/dashboard/stock/cargar", label: "Escanear producto", tint: "brand" },
  { href: "/dashboard/clients", label: "Clientes", tint: "violet" },
  { href: "/dashboard/caja", label: "Caja", tint: "gold" },
  { href: "/dashboard/estadisticas", label: "Estadísticas", tint: "brand" },
  { href: "/dashboard", label: "Mis listas", tint: "violet" },
  { href: "/dashboard/upload", label: "Subir lista", tint: "gold" },
  { href: "/dashboard/empleados", label: "Empleados", tint: "brand" },
];

export default async function DashboardLayout({ children }: LayoutProps<"/dashboard">) {
  const session = await requireOwnerSession();

  return (
    <div className="flex min-h-screen flex-col lg:flex-row">
      <DashboardSidebar logoHref="/dashboard" items={NAV_ITEMS} userLabel={session.name || session.email} />
      <main className="mx-auto w-full max-w-4xl flex-1 px-6 py-10">{children}</main>
    </div>
  );
}
