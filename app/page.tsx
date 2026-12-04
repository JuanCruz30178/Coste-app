import Link from "next/link";
import { primaryButtonClass } from "@/lib/ui";

const STEPS = [
  {
    n: "01",
    title: "Subís tus listas",
    body: "Excel, CSV o PDF. Podés subir muchos archivos a la vez, cada uno con sus propios productos y precios.",
  },
  {
    n: "02",
    title: "CosteApp calcula todo",
    body: "Identificamos el producto, el costo y el precio de venta de cada fila y calculamos el margen al instante.",
  },
  {
    n: "03",
    title: "Ves tu ganancia real",
    body: "Por producto, por lista y en total. Sin planillas armadas a mano ni cálculos manuales.",
  },
];

export default function Home() {
  return (
    <div className="flex flex-col flex-1">
      <header className="relative border-b border-line-soft">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-5">
          <span className="font-display text-xl text-ink">
            Coste<span className="gradient-text">App</span>
          </span>
          <nav className="flex items-center gap-4 text-sm">
            <Link href="/login" className="text-ink-2 hover:text-ink">
              Ingresar
            </Link>
            <Link href="/signup" className={`${primaryButtonClass} w-auto px-4 py-2`}>
              Crear cuenta gratis
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1">
        <section className="gradient-mesh overflow-hidden">
          <div className="relative mx-auto max-w-3xl px-6 pb-16 pt-16 text-center sm:pt-24">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-soft px-3.5 py-1.5 text-xs font-semibold text-brand-2">
              ● Para pymes y comercios
            </span>
            <h1 className="font-display mt-5 text-4xl leading-tight text-ink sm:text-5xl">
              Sabé cuánto ganás, lista por lista.
            </h1>
            <p className="mx-auto mt-5 max-w-xl text-lg text-ink-2">
              CosteApp lee tus listas de precios y calcula tu costo, tu ganancia y tu margen automáticamente —
              para que dejes de armar planillas a mano, vendas lo que vendas.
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

        <section id="como-funciona" className="border-t border-line-soft bg-paper-2 py-20">
          <div className="mx-auto max-w-5xl px-6">
            <h2 className="font-display text-center text-3xl text-ink">Cómo funciona</h2>
            <div className="mt-12 grid gap-8 sm:grid-cols-3">
              {STEPS.map((step) => (
                <div key={step.n}>
                  <span className="font-display text-sm text-gold">{step.n}</span>
                  <h3 className="font-display mt-2 text-xl text-ink">{step.title}</h3>
                  <p className="mt-2 text-sm text-ink-2">{step.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="py-20">
          <div className="mx-auto max-w-5xl px-6">
            <div className="grid items-center gap-10 sm:grid-cols-2">
              <div>
                <h2 className="font-display text-3xl text-ink">Para empresas chicas y grandes</h2>
                <p className="mt-4 text-ink-2">
                  Si tenés que revisar decenas de archivos con distintos productos y precios para saber si un
                  pedido conviene, CosteApp te ahorra ese trabajo manual desde el primer archivo que subas.
                </p>
                <ul className="mt-6 space-y-3 text-sm text-ink-2">
                  <li className="flex gap-2">
                    <span className="text-brand">✓</span> Sin planillas armadas a mano
                  </li>
                  <li className="flex gap-2">
                    <span className="text-brand">✓</span> Margen por producto y por lista
                  </li>
                  <li className="flex gap-2">
                    <span className="text-brand">✓</span> Historial de todas tus listas subidas
                  </li>
                </ul>
              </div>
              <div className="rounded-2xl border border-line bg-surface p-6 shadow-sm">
                <p className="text-xs uppercase tracking-wide text-ink-3">Ejemplo</p>
                <div className="mt-4 space-y-3">
                  <Row label="Facturación" value="$4.280.500" />
                  <Row label="Costo" value="$3.015.200" />
                  <Row label="Ganancia" value="$1.265.300" tone="profit" />
                  <Row label="Margen" value="29,6%" />
                </div>
              </div>
            </div>
          </div>
        </section>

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

function Row({ label, value, tone }: { label: string; value: string; tone?: "profit" }) {
  return (
    <div className="flex items-center justify-between text-sm">
      <span className="text-ink-3">{label}</span>
      <span className={`font-medium tabular-nums ${tone === "profit" ? "text-profit" : "text-ink"}`}>{value}</span>
    </div>
  );
}

function StatTile({
  tint,
  label,
  value,
}: {
  tint: "violet" | "brand" | "gold" | "neutral";
  label: string;
  value: string;
}) {
  const bg =
    tint === "violet"
      ? "bg-violet-soft"
      : tint === "brand"
        ? "bg-brand-soft"
        : tint === "gold"
          ? "bg-gold-soft"
          : "bg-paper-2";
  const valueColor = tint === "brand" ? "text-brand-2" : tint === "gold" ? "text-gold" : "text-ink";

  return (
    <div className={`rounded-xl p-3.5 ${bg}`}>
      <p className="text-[11px] uppercase tracking-wide text-ink-3">{label}</p>
      <p className={`font-display mt-1 text-lg ${valueColor}`}>{value}</p>
    </div>
  );
}
