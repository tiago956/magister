"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { criarClienteNavegador } from "@/lib/supabase/client";
import { BUCKET, caminhoDoArquivo, TAMANHO_MAX, TIPOS_ARQUIVO } from "@/lib/cadastro";

/** Envia um novo documento para a pasta do cadastro (pessoa vinculada ou direção). */
export default function EnviarAnexo({ pasta, categorias }: { pasta: string; categorias: { id: string; rotulo: string }[] }) {
  const router = useRouter();
  const [categoria, setCategoria] = useState(categorias[0]?.id ?? "outros");
  const [arquivos, setArquivos] = useState<File[]>([]);
  const [estado, setEstado] = useState<{ tipo: "ok" | "erro"; msg: string } | null>(null);
  const [enviando, setEnviando] = useState(false);

  async function enviar() {
    if (!arquivos.length) return;
    const grande = arquivos.find((f) => f.size > TAMANHO_MAX);
    if (grande) return setEstado({ tipo: "erro", msg: `O arquivo "${grande.name}" passa de 10 MB.` });
    setEnviando(true);
    setEstado(null);
    const supabase = criarClienteNavegador();
    const falhas: string[] = [];
    for (const f of arquivos) {
      const { error } = await supabase.storage
        .from(BUCKET)
        .upload(caminhoDoArquivo(pasta, categoria, f.name), f, { contentType: f.type || undefined });
      if (error) falhas.push(f.name);
    }
    setEnviando(false);
    setArquivos([]);
    setEstado(
      falhas.length
        ? { tipo: "erro", msg: `Não foi possível enviar: ${falhas.join(", ")}.` }
        : { tipo: "ok", msg: arquivos.length === 1 ? "Documento enviado." : "Documentos enviados." },
    );
    router.refresh();
  }

  return (
    <div className="flex flex-col gap-3 border-t border-borda pt-4">
      <span className="text-[13px] font-medium text-cinza-escuro">Enviar documento</span>
      <div className="flex flex-wrap items-center gap-3">
        <select
          value={categoria}
          onChange={(e) => setCategoria(e.target.value)}
          aria-label="Tipo de documento"
          className="rounded-sm border border-borda bg-white px-3 py-2 text-sm"
        >
          {categorias.map((c) => (
            <option key={c.id} value={c.id}>
              {c.rotulo}
            </option>
          ))}
        </select>
        <input
          type="file"
          accept={TIPOS_ARQUIVO}
          multiple
          key={estado?.msg ?? "novo"}
          onChange={(e) => setArquivos(Array.from(e.target.files ?? []))}
          aria-label="Arquivos"
          className="text-sm file:mr-3 file:rounded-sm file:border file:border-borda file:bg-cinza-claro file:px-3 file:py-2 file:text-sm"
        />
        <button
          type="button"
          onClick={enviar}
          disabled={!arquivos.length || enviando}
          className="rounded-sm border-2 border-trinitas-profundo bg-trinitas-profundo px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
        >
          {enviando ? "Enviando..." : "Enviar"}
        </button>
      </div>
      {estado && (
        <p role="status" className={"text-sm " + (estado.tipo === "ok" ? "text-trinitas-texto" : "text-alerta-texto")}>
          {estado.msg}
        </p>
      )}
    </div>
  );
}
