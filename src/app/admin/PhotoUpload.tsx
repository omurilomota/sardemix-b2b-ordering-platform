"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { ImagePlus, Loader2, Trash2, UploadCloud } from "lucide-react";

export function PhotoUpload({ value, onChange }: { value: string; onChange: (url: string) => void }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [error, setError] = useState("");

  async function upload(file: File) {
    setError("");
    if (!file.type.startsWith("image/")) { setError("Selecione um arquivo de imagem."); return; }
    if (file.size > 8 * 1024 * 1024) { setError("A foto deve ter no máximo 8 MB."); return; }
    setUploading(true);
    try {
      const form = new FormData();
      form.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: form });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Falha ao enviar a foto.");
      if (value) fetch("/api/admin/upload", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ url: value }) }).catch(() => {});
      onChange(data.url);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Falha ao enviar a foto.");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  function remove() {
    if (value) fetch("/api/admin/upload", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ url: value }) }).catch(() => {});
    onChange("");
    setError("");
  }

  return (
    <div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="sr-only"
        onChange={(e) => { const f = e.target.files?.[0]; if (f) upload(f); }}
      />
      {value ? (
        <div className="overflow-hidden rounded-xl border border-forest/15 bg-white">
          <div className="relative aspect-[16/10] bg-cream-dark">
            <Image src={value} alt="Foto do produto" fill sizes="(max-width: 768px) 100vw, 600px" className="object-cover" />
            {uploading && (
              <div className="absolute inset-0 grid place-items-center bg-forest-deep/50 text-cream">
                <Loader2 className="h-8 w-8 animate-spin" />
              </div>
            )}
          </div>
          <div className="flex items-center gap-3 p-3">
            <button type="button" onClick={() => inputRef.current?.click()} disabled={uploading}
              className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-lg border border-forest/20 text-sm font-bold text-forest hover:bg-cream-dark disabled:opacity-50">
              <ImagePlus className="h-4 w-4" /> Trocar foto
            </button>
            <button type="button" onClick={remove} disabled={uploading}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-coral/25 px-4 text-sm font-bold text-coral hover:bg-coral/10 disabled:opacity-50">
              <Trash2 className="h-4 w-4" /> Remover
            </button>
          </div>
        </div>
      ) : (
        <div
          role="button"
          tabIndex={0}
          onClick={() => inputRef.current?.click()}
          onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") inputRef.current?.click(); }}
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => { e.preventDefault(); setDragOver(false); const f = e.dataTransfer.files?.[0]; if (f) upload(f); }}
          className={`flex min-h-44 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-8 text-center transition ${
            dragOver ? "border-coral bg-coral/5" : "border-forest/25 bg-white hover:border-forest/50"
          }`}
        >
          {uploading ? <Loader2 className="h-9 w-9 animate-spin text-forest" /> : <UploadCloud className="h-9 w-9 text-forest/50" />}
          <p className="mt-3 text-base font-bold text-forest">
            {uploading ? "Enviando foto…" : "Arraste a foto aqui"}
          </p>
          <p className="mt-1 text-sm text-forest/60">ou toque para escolher da galeria ou câmera</p>
          <p className="mt-2 text-sm text-forest/40">JPG, PNG, WebP ou AVIF · até 8 MB</p>
        </div>
      )}
      {error && <p className="mt-2 text-sm font-semibold text-coral" role="alert">{error}</p>}
    </div>
  );
}
