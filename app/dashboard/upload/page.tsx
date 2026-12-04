import { UploadForm } from "@/components/UploadForm";

export default function UploadPage() {
  return (
    <div className="mx-auto max-w-xl">
      <h1 className="font-display text-3xl text-ink">Subí tus listas de precios</h1>
      <p className="mt-2 text-sm text-ink-3">
        Podés elegir varios archivos a la vez. Cada uno se procesa por separado y queda guardado como una lista
        en tu panel.
      </p>
      <div className="mt-8 rounded-2xl border border-line bg-surface p-6 shadow-sm">
        <UploadForm />
      </div>
    </div>
  );
}
