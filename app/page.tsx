import Link from "next/link";
import { primaryButtonClass, secondaryButtonClass } from "@/lib/ui";

const STEPS = [
  {
    n: "01",
    tint: "violet" as const,
    title: "Subís tus listas",
    body: "Excel, CSV o PDF. Podés subir muchos archivos a la vez, cada uno con sus propios productos y precios.",
  },
  {
    n: "02",
    tint: "brand" as const,
    title: "CosteApp calcula todo",
    body: "Identificamos el producto, el costo y el precio de venta de cada fila y calculamos el margen al instante.",
  },
  {
    n: "03",
    tint: "gold" as const,
    title: "Ves tu ganancia real",
    body: "Por producto, por lista y en total. Sin planillas armadas a mano ni cálculos manuales.",
  },
];

const BENEFITS = [
  { tint: "violet" as const, text: "Sin planillas armadas a mano" },
  { tint: "brand" as const, text: "Margen por producto y por lista" },
  { tint: "gold" as const, text: "Historial de todas tus listas subidas" },
];

const FEATURES = [
  {
    tint: "violet" as const,
    title: "Listas de precios",
    body: "Subí Excel, CSV o PDF y calculamos costo, precio y margen de cada producto al instante.",
  },
  {
    tint: "brand" as const,
    title: "Inventario y stock",
    body: "Cargá lo que te llegó de tus proveedores y mirá cuánto tenés, cuánto vendiste y cuánto ganaste.",
  },
  {
    tint: "gold" as const,
    title: "Venta rápida",
    body: "Escaneá el código de barras o buscá el producto por nombre y armá la venta en segundos.",
  },
  {
    tint: "violet" as const,
    title: "Proveedores",
    body: "Guardá tus proveedores y el historial de compras que les hiciste a cada uno.",
  },
  {
    tint: "brand" as const,
    title: "Caja",
    body: "Abrí la caja con un saldo inicial, cargá ingresos y egresos, y cerrala con el conteo del día.",
  },
  {
    tint: "gold" as const,
    title: "Órdenes",
    body: "Anotá cada venta como en un talonario de papel, y al cerrar caja te avisa si algún precio no coincide.",
  },
  {
    tint: "violet" as const,
    title: "Pedidos",
    body: "Encargos de clientes con fecha de entrega, en una lista y en un calendario que avisa los que están por vencer.",
  },
  {
    tint: "brand" as const,
    title: "Estadísticas",
    body: "Ventas por día y por mes, y tus productos más vendidos, para saber cómo te está yendo de un vistazo.",
  },
  {
    tint: "gold" as const,
    title: "Empleados",
    body: "Creales un acceso a tus empleados con su propio panel: Crear orden, Productos y Pedidos, sin ver el resto.",
  },
];

export default function Home() {
  return (
    <div className="flex flex-col flex-1">
      <header className="relative z-10 border-b border-line-soft">
        <div className="mx-auto flex max-w-5xl flex-col items-center gap-3 px-4 py-4 sm:flex-row sm:justify-between sm:gap-2 sm:px-6 sm:py-5">
          <span className="font-display text-xl text-ink sm:text-2xl md:text-3xl">
            Coste<span className="gradient-text">App</span>
          </span>
          <nav className="flex w-full flex-wrap items-center justify-center gap-1.5 sm:w-auto sm:flex-nowrap sm:justify-end sm:gap-3">
            <Link
              href="/login"
              className={`inline-flex shrink-0 whitespace-nowrap ${secondaryButtonClass} text-sm sm:text-base`}
            >
              Ingresar
            </Link>
            <Link
              href="/login/empleado"
              className={`inline-flex shrink-0 whitespace-nowrap ${secondaryButtonClass} text-sm sm:text-base`}
            >
              Soy Empleado
            </Link>
            <Link
              href="/signup"
              className={`${primaryButtonClass} w-auto shrink-0 whitespace-nowrap text-sm sm:text-base`}
            >
              <span className="sm:hidden">Crear cuenta</span>
              <span className="hidden sm:inline">Crear cuenta gratis</span>
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1">
        <div className="gradient-mesh relative overflow-hidden">
        <section className="relative">
          <div className="relative mx-auto max-w-3xl px-6 pb-16 pt-16 text-center sm:pt-24">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-soft px-3.5 py-1.5 text-xs font-semibold text-brand-2">
              ● Para pymes y comercios
            </span>
            <h1 className="font-display mt-5 text-4xl leading-tight text-ink sm:text-5xl">
              Controlá cuánto ganás, lista por lista.
            </h1>
            <p className="mx-auto mt-5 max-w-xl text-lg text-ink-2">
              CosteApp lee tus listas de precios y calcula tu costo, tu ganancia y tu margen automáticamente —
              para que dejes de armar planillas a mano, vendas lo que vendas. Además, controlás tus productos,
              tus ventas del día y el resultado final al cerrar la caja, todo en un mismo lugar.
            </p>
            <div className="mt-8 flex items-center justify-center gap-4">
              <Link href="/signup" className={`${primaryButtonClass} w-auto px-6`}>
                Empezar gratis
              </Link>
              <a href="#como-funciona" className="text-sm font-medium text-ink-2 hover:text-ink">
                Ver cómo funciona →
              </a>
            </div>

            <div className="relative mt-12 rounded-2xl border border-line bg-surface p-5 text-left shadow-[0_12px_30px_rgba(22,199,132,0.12)]">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <StatTile tint="violet" label="Facturación" value="$4.280.500" />
                <StatTile tint="neutral" label="Costo" value="$3.015.200" />
                <StatTile tint="brand" label="Ganancia" value="+$1.265.300" />
                <StatTile tint="gold" label="Margen" value="29,6%" />
              </div>
            </div>
          </div>
        </section>

        <section id="como-funciona" className="relative py-20">
          <div className="mx-auto max-w-5xl px-6">
            <h2 className="font-display text-center text-3xl text-ink">Cómo funciona</h2>
            <div className="mt-12 grid gap-6 sm:grid-cols-3">
              {STEPS.map((step) => (
                <div
                  key={step.n}
                  className="rounded-2xl border border-line bg-surface p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                >
                  <span
                    className={`font-display inline-flex h-10 w-10 items-center justify-center rounded-full text-sm ${tintBg(step.tint)} ${tintText(step.tint)}`}
                  >
                    {step.n}
                  </span>
                  <h3 className="font-display mt-4 text-xl text-ink">{step.title}</h3>
                  <p className="mt-2 text-sm text-ink-2">{step.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="relative py-20">
          <div className="mx-auto max-w-5xl px-6">
            <h2 className="font-display text-center text-3xl text-ink">Todo lo que podés manejar desde un solo lugar</h2>
            <p className="mx-auto mt-3 max-w-xl text-center text-ink-2">
              CosteApp no es solo para calcular márgenes — es el panel completo de tu negocio, del día a día al
              cierre de caja.
            </p>
            <div className="mt-12 grid gap-6 sm:grid-cols-3">
              {FEATURES.map((feature) => (
                <div
                  key={feature.title}
                  className="rounded-2xl border border-line bg-surface p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                >
                  <span className={`inline-flex h-2.5 w-2.5 rounded-full ${tintDot(feature.tint)}`} />
                  <h3 className="font-display mt-3 text-lg text-ink">{feature.title}</h3>
                  <p className="mt-2 text-sm text-ink-2">{feature.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="relative py-20">
          <div className="mx-auto max-w-5xl px-6">
            <div className="grid items-center gap-10 sm:grid-cols-2">
              <div>
                <h2 className="font-display text-3xl text-ink">Para empresas chicas y grandes</h2>
                <p className="mt-4 text-ink-2">
                  Si tenés que revisar decenas de archivos con distintos productos y precios para saber si un
                  pedido conviene, CosteApp te ahorra ese trabajo manual desde el primer archivo que subas.
                </p>
                <ul className="mt-6 space-y-3 text-sm text-ink-2">
                  {BENEFITS.map((b) => (
                    <li key={b.text} className="flex items-center gap-3">
                      <span
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs ${tintBg(b.tint)} ${tintText(b.tint)}`}
                      >
                        ✓
                      </span>
                      {b.text}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-2xl border border-line bg-surface p-6 shadow-[0_12px_30px_rgba(124,92,252,0.12)]">
                <p className="text-xs uppercase tracking-wide text-ink-3">Ejemplo</p>
                <div className="mt-4 grid grid-cols-2 gap-3">
                  <StatTile tint="violet" label="Facturación" value="$4.280.500" />
                  <StatTile tint="neutral" label="Costo" value="$3.015.200" />
                  <StatTile tint="brand" label="Ganancia" value="+$1.265.300" />
                  <StatTile tint="gold" label="Margen" value="29,6%" />
                </div>
              </div>
            </div>
          </div>
        </section>
        </div>

        <section className="border-t border-line-soft bg-gradient-to-r from-violet to-brand py-16 text-center">
          <div className="mx-auto max-w-2xl px-6">
            <h2 className="font-display text-3xl text-white">Probalo con tu primera lista</h2>
            <p className="mt-3 text-white/80">Crear una cuenta es gratis y no necesitás tarjeta.</p>
            <Link
              href="/signup"
              className="mt-6 inline-flex items-center justify-center rounded-full bg-white px-6 py-2.5 text-sm font-semibold text-ink transition hover:bg-paper-2"
            >
              Crear cuenta gratis
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-line-soft py-8 text-center text-sm text-ink-3">
        © {new Date().getFullYear()} CosteApp
      </footer>
    </div>
  );
}

type Tint = "violet" | "brand" | "gold" | "neutral";

function tintBg(tint: Tint): string {
  if (tint === "violet") return "bg-violet-soft";
  if (tint === "brand") return "bg-brand-soft";
  if (tint === "gold") return "bg-gold-soft";
  return "bg-paper-2";
}

function tintDot(tint: Tint): string {
  if (tint === "violet") return "bg-violet";
  if (tint === "brand") return "bg-brand";
  if (tint === "gold") return "bg-gold";
  return "bg-ink-3";
}

function tintText(tint: Tint): string {
  if (tint === "violet") return "text-violet";
  if (tint === "brand") return "text-brand-2";
  if (tint === "gold") return "text-gold";
  return "text-ink";
}

function StatTile({ tint, label, value }: { tint: Tint; label: string; value: string }) {
  return (
    <div className={`rounded-xl p-3.5 ${tintBg(tint)}`}>
      <p className="text-[11px] uppercase tracking-wide text-ink-3">{label}</p>
      <p className={`font-display mt-1 text-lg ${tintText(tint)}`}>{value}</p>
    </div>
  );
}
