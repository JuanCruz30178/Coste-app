"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { upload } from "@vercel/blob/client";
import { formatCurrency } from "@/lib/format";
import { primaryButtonClass } from "@/lib/ui";

type FileStatus = {
  state: "pending" | "uploading" | "done" | "error";
  message?: string;
};

type UploadResult = { ok: true; itemCount: number; [key: string]: unknown } | { ok: false; error: string };

const MAX_FILE_BYTES = 25 * 1024 * 1024;

function describeSuccess(mode: "priceList" | "stock", data: UploadResult): string {
  if (!data.ok) return "";
  if (mode === "stock") return `${data.itemCount} producto(s) sumados al stock`;
  return `${data.itemCount} producto(s) · ganancia ${formatCurrency(Number(data.totalProfit ?? 0))}`;
}

export function UploadForm({
  mode = "priceList",
  endpoint = "/api/upload",
  resultsHref = "/dashboard",
  resultsLabel = "Ver resultados en el panel",
}: {
  mode?: "priceList" | "stock";
  endpoint?: string;
  resultsHref?: string;
  resultsLabel?: string;
}) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [statuses, setStatuses] = useState<Record<string, FileStatus>>({});
  const [running, setRunning] = useState(false);

  function handlePick(e: React.ChangeEvent<HTMLInputElement>) {
    const picked = Array.from(e.target.files ?? []);
    setFiles(picked);
    setStatuses({});
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (files.length === 0 || running) return;
    setRunning(true);

    for (const file of files) {
      setStatuses((prev) => ({ ...prev, [file.name]: { state: "uploading" } }));

      if (file.size > MAX_FILE_BYTES) {
        setStatuses((prev) => ({
          ...prev,
          [file.name]: { state: "error", message: "El archivo supera el máximo de 25 MB." },
        }));
        continue;
      }

      try {
        const blob = await upload(file.name, file, {
          access: "private",
          handleUploadUrl: "/api/blob-upload",
        });

        const res = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ blobUrl: blob.url, fileName: file.name }),
        });

        let data: UploadResult;
        try {
          data = await res.json();
        } catch {
          setStatuses((prev) => ({
            ...prev,
            [file.name]: { state: "error", message: `Error del servidor (${res.status}).` },
          }));
          continue;
        }

        if (data.ok) {
          setStatuses((prev) => ({
            ...prev,
            [file.name]: { state: "done", message: describeSuccess(mode, data) },
          }));
        } else {
          setStatuses((prev) => ({
            ...prev,
            [file.name]: { state: "error", message: data.error ?? "No se pudo procesar." },
          }));
        }
      } catch (err) {
        setStatuses((prev) => ({
          ...prev,
          [file.name]: {
            state: "error",
            message: `Error de red al subir el archivo${err instanceof Error && err.message ? `: ${err.message}` : ""}.`,
          },
        }));
      }
    }

    setRunning(false);
    router.refresh();
  }

  const finished = files.length > 0 && files.every((f) => ["done", "error"].includes(statuses[f.name]?.state));

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div
        className="rounded-xl border-2 border-dashed border-line px-6 py-10 text-center cursor-pointer hover:border-brand/50 transition"
        onClick={() => inputRef.current?.click()}
      >
        <input
          ref={inputRef}
          type="file"
          multiple
          accept=".csv,.xlsx,.pdf"
          onChange={handlePick}
          className="hidden"
        />
        <p className="text-sm text-ink-2">
          {files.length > 0 ? `${files.length} archivo(s) seleccionado(s)` : "Hacé clic para elegir tus archivos"}
        </p>
        <p className="mt-1 text-xs text-ink-3">Excel (.xlsx), CSV o PDF — hasta 25&nbsp;MB cada uno</p>
      </div>

      {files.length > 0 && (
        <ul className="divide-y divide-line-soft rounded-xl border border-line bg-surface">
          {files.map((file) => {
            const status = statuses[file.name];
            return (
              <li key={file.name} className="flex items-center justify-between gap-3 px-4 py-3 text-sm">
                <span className="truncate text-ink-2">{file.name}</span>
                <StatusBadge status={status} />
              </li>
            );
          })}
        </ul>
      )}

      {!finished ? (
        <button type="submit" disabled={files.length === 0 || running} className={primaryButtonClass}>
          {running ? "Procesando…" : `Subir y calcular ${files.length > 0 ? `(${files.length})` : ""}`}
        </button>
      ) : (
        <Link href={resultsHref} className={`${primaryButtonClass} block text-center`}>
          {resultsLabel}
        </Link>
      )}
    </form>
  );
}

function StatusBadge({ status }: { status?: FileStatus }) {
  if (!status || status.state === "pending") {
    return <span className="shrink-0 text-xs text-ink-3">Pendiente</span>;
  }
  if (status.state === "uploading") {
    return <span className="shrink-0 text-xs text-ink-3">Procesando…</span>;
  }
  if (status.state === "done") {
    return <span className="shrink-0 text-xs font-medium text-profit">{status.message}</span>;
  }
  return <span className="shrink-0 max-w-[50%] text-right text-xs font-medium text-loss">{status.message}</span>;
}
