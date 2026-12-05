"use client";

import { useEffect, useRef, useState } from "react";
import { BrowserMultiFormatReader } from "@zxing/browser";

export function BarcodeScannerModal({
  onDetected,
  onClose,
}: {
  onDetected: (code: string) => void;
  onClose: () => void;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const onDetectedRef = useRef(onDetected);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    onDetectedRef.current = onDetected;
  }, [onDetected]);

  useEffect(() => {
    const reader = new BrowserMultiFormatReader();
    let stopped = false;
    let controls: { stop: () => void } | null = null;

    reader
      .decodeFromConstraints({ video: { facingMode: "environment" } }, videoRef.current!, (result) => {
        if (result && !stopped) {
          stopped = true;
          controls?.stop();
          onDetectedRef.current(result.getText());
        }
      })
      .then((c) => {
        if (stopped) {
          c.stop();
        } else {
          controls = c;
        }
      })
      .catch((err: unknown) => {
        const name = err instanceof Error ? err.name : "";
        setError(
          name === "NotAllowedError"
            ? "No pudimos acceder a la cámara. Dale permiso en el navegador e intentá de nuevo."
            : "No pudimos abrir la cámara en este dispositivo.",
        );
      });

    return () => {
      stopped = true;
      controls?.stop();
    };
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4" onClick={onClose}>
      <div
        className="relative w-full max-w-sm overflow-hidden rounded-2xl bg-surface p-4 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg text-ink">Escanear código de barras</h2>
          <button type="button" onClick={onClose} className="text-ink-3 hover:text-ink" aria-label="Cerrar">
            ✕
          </button>
        </div>

        {error ? (
          <p className="mt-6 text-sm text-loss">{error}</p>
        ) : (
          <div className="relative mt-4 overflow-hidden rounded-xl bg-black">
            {/* eslint-disable-next-line jsx-a11y/media-has-caption */}
            <video ref={videoRef} className="aspect-[4/3] w-full object-cover" muted playsInline />
            <div className="pointer-events-none absolute inset-x-10 top-1/2 h-16 -translate-y-1/2 rounded-lg border-2 border-brand" />
          </div>
        )}
        <p className="mt-3 text-center text-xs text-ink-3">Apuntá la cámara al código de barras.</p>
      </div>
    </div>
  );
}
