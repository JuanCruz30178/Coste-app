"use client";

import { useTransition } from "react";
import { assignEmployeeAction } from "@/app/actions/sucursales";

export function EmployeeSucursalSelect({
  employeeId,
  currentSucursalId,
  sucursales,
}: {
  employeeId: string;
  currentSucursalId: string | null;
  sucursales: { id: string; name: string }[];
}) {
  const [isPending, startTransition] = useTransition();

  function handleChange(e: React.ChangeEvent<HTMLSelectElement>) {
    const value = e.target.value;
    startTransition(async () => {
      await assignEmployeeAction(employeeId, value === "" ? null : value);
    });
  }

  return (
    <select
      defaultValue={currentSucursalId ?? ""}
      onChange={handleChange}
      disabled={isPending}
      className="rounded-lg border border-line bg-paper px-2 py-1 text-sm text-ink disabled:opacity-60"
    >
      <option value="">Sin sucursal</option>
      {sucursales.map((s) => (
        <option key={s.id} value={s.id}>
          {s.name}
        </option>
      ))}
    </select>
  );
}
