import Link from "next/link";
import { TicketForm } from "@/components/TicketForm";

export default function NewTicketPage() {
  return (
    <div className="mx-auto max-w-lg">
      <Link href="/dashboard/tickets" className="text-sm text-ink-3 hover:text-ink">
        ← Tickets
      </Link>
      <h1 className="font-display mt-3 text-2xl text-ink">Nuevo ticket</h1>
      <p className="mt-1 text-sm text-ink-3">
        Anotá lo que se lleva el cliente, como en un ticket de papel: producto, cantidad y precio. El total se
        calcula solo.
      </p>
      <div className="mt-6 rounded-2xl border border-line bg-surface p-6 shadow-sm">
        <TicketForm />
      </div>
    </div>
  );
}
