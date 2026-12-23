"use client";

import { useState } from "react";
import { criarClienteNavegador } from "@/lib/supabase/client";
import CamposCadastro from "@/components/cadastro/campos";
import {
  anexosDo,
  BUCKET,
  caminhoDoArquivo,
  cpfValido,
  lerFormulario,
  NOME_FUNCAO,
  NOME_TIPO,
  TAMANHO_MAX,
  TIPOS_ARQUIVO,
  type FuncaoCadastro,
  type TipoContratacao,
} from "@/lib/cadastro";

type Etapa = "preenchendo" | "enviando" | "pronto";

const botao =
  "rounded-sm border-2 border-trinitas-profundo bg-trinitas-profundo px-6 py-3 text-sm font-medium text-white hover:border-trinitas-hover hover:bg-trinitas-hover disabled:opacity-60";

export default function FormularioCadastro() {
  const [tipo, setTipo] = useState<TipoContratacao | null>(null);
  const [funcao, setFuncao] = useState<FuncaoCadastro | "">("");
  const [arquivos, setArquivos] = useState<Record<string, File[]>>({});
  const [etapa, setEtapa] = useState<Etapa>("preenchendo");
  const [erro, setErro] = useState<string | null>(null);
  const [falharam, setFalharam] = useState<{ categoria: string; arquivo: File }[]>([]);
  const [pasta, setPasta] = useState<string | null>(null);
  const [progresso, setProgresso] = useState("");

  async function enviarArquivos(lista: { categoria: string; arquivo: File }[], destino: string) {
    const supabase = criarClienteNavegador();
    const erros: { categoria: string; arquivo: File }[] = [];
    let i = 0;
    for (const item of lista) {
      i++;
      setProgresso(`Enviando anexo ${i} de ${lista.length}...`);
      const { error } = await supabase.storage
        .from(BUCKET)
        .upload(caminhoDoArquivo(destino, item.categoria, item.arquivo.name), item.arquivo, { contentType: item.arquivo.type || undefined });
      if (error) erros.push(item);
    }
    setProgresso("");
    return erros;
  }

  async function enviar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!tipo || !funcao) return;
    setErro(null);
    const form = new FormData(e.currentTarget);
    if (String(form.get("site") ?? "")) return; // armadilha para robôs

    const { colunas, dados, faltando } = lerFormulario(form, tipo);
    if (faltando.length) return setErro(`Preencha: ${faltando.join(", ")}.`);
    if (!cpfValido(colunas.cpf)) return setErro("O CPF informado não é válido.");

    const lista: { categoria: string; arquivo: File }[] = [];
    for (const a of anexosDo(tipo)) {
      const fs = arquivos[a.id] ?? [];
      if (a.obrigatorio(tipo, funcao) && !fs.length) return setErro(`Anexe: ${a.rotulo}.`);
      for (const f of fs) {
        if (f.size > TAMANHO_MAX) return setErro(`O arquivo "${f.name}" passa de 10 MB.`);
        lista.push({ categoria: a.id, arquivo: f });
      }
    }
    if (!form.get("consentimento")) return setErro("É preciso autorizar o uso dos dados para enviar.");

    setEtapa("enviando");
    setProgresso("Enviando seus dados...");
    const supabase = criarClienteNavegador();
    const { data, error } = await supabase.rpc("enviar_cadastro_equipe", {
      p_tipo: tipo,
      p_funcao: funcao,
      p_nome: colunas.nome,
      p_email: colunas.email,
      p_telefone: colunas.telefone,
      p_cpf: colunas.cpf,
      p_dados: { ...dados, consentimento_em: new Date().toISOString() },
    });
    if (error || !data) {
      setEtapa("preenchendo");
      setProgresso("");
      return setErro(error?.message.split("\n")[0] ?? "Não foi possível enviar. Tente novamente.");
    }
    const destino = String(data);
    setPasta(destino);
    setFalharam(await enviarArquivos(lista, destino));
    setEtapa("pronto");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function tentarDeNovo() {
    if (!pasta) return;
    setEtapa("enviando");
    setFalharam(await enviarArquivos(falharam, pasta));
    setEtapa("pronto");
  }

  if (etapa === "pronto") {
    return (
      <section className="flex flex-col gap-4 border border-borda border-l-4 border-l-trinitas bg-white p-6">
        <h2 className="text-2xl">Cadastro recebido</h2>
        <p className="leading-relaxed text-cinza-escuro">
          Obrigado! Seus dados chegaram à direção da Trinitas. Quando o seu acesso ao Magister for criado, você poderá conferir e atualizar
          estas informações em <strong>Meus dados</strong>.
        </p>
        {falharam.length > 0 && (
          <div className="flex flex-col gap-3 rounded-sm bg-alerta-suave px-4 py-3 text-sm text-alerta-texto">
            <p>
              Alguns anexos não foram enviados: {falharam.map((f) => f.arquivo.name).join(", ")}. Verifique a conexão e tente de novo. Se
              continuar, envie os documentos diretamente à escola.
            </p>
            <button type="button" onClick={tentarDeNovo} className="self-start rounded-sm border border-alerta-texto px-4 py-2 font-medium">
              Tentar enviar de novo
            </button>
          </div>
        )}
      </section>
    );
  }

  return (
    <form onSubmit={enviar} className="flex flex-col gap-8" noValidate={false}>
      <section className="flex flex-col gap-4 border border-borda bg-white p-6">
        <h2 className="text-xl">Tipo de contratação</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {(Object.keys(NOME_TIPO) as TipoContratacao[]).map((t) => (
            <label
              key={t}
              className={
                "flex cursor-pointer items-center gap-3 rounded-sm border px-4 py-3 text-sm " +
                (tipo === t ? "border-trinitas-profundo bg-trinitas-suave font-semibold" : "border-borda hover:bg-cinza-claro")
              }
            >
              <input type="radio" name="tipo" value={t} checked={tipo === t} onChange={() => setTipo(t)} className="h-4 w-4 accent-trinitas-profundo" />
              {NOME_TIPO[t]}
            </label>
          ))}
        </div>
        <label className="flex flex-col gap-1.5 text-[13px] font-medium text-cinza-escuro">
          Função na equipe <span className="sr-only">(obrigatório)</span>
          <select
            required
            value={funcao}
            onChange={(e) => setFuncao(e.target.value as FuncaoCadastro)}
            className="w-full rounded-sm border border-borda bg-white px-3 py-2.5 text-sm text-carvao sm:w-96"
          >
            <option value="">Escolha</option>
            {(Object.keys(NOME_FUNCAO) as FuncaoCadastro[]).map((f) => (
              <option key={f} value={f}>
                {NOME_FUNCAO[f]}
              </option>
            ))}
          </select>
        </label>
      </section>

      {tipo && funcao && (
        <>
          <section className="flex flex-col gap-8 border border-borda bg-white p-6">
            <CamposCadastro tipo={tipo} />
            {/* Campo invisível: pessoas não preenchem, robôs sim. */}
            <input type="text" name="site" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
          </section>

          <section className="flex flex-col gap-5 border border-borda bg-white p-6">
            <div>
              <h2 className="text-xl">Documentos</h2>
              <p className="mt-1 text-sm text-cinza-medio">PDF ou foto (JPG, PNG, HEIC), até 10 MB por arquivo. Itens com * são obrigatórios.</p>
            </div>
            {anexosDo(tipo).map((a) => {
              const obrig = a.obrigatorio(tipo, funcao);
              const fs = arquivos[a.id] ?? [];
              return (
                <label key={a.id} className="flex flex-col gap-1.5 text-[13px] font-medium text-cinza-escuro">
                  <span>
                    {a.rotulo}
                    {obrig && <span className="text-alerta-texto"> *</span>}
                  </span>
                  <input
                    type="file"
                    accept={TIPOS_ARQUIVO}
                    multiple
                    onChange={(e) => setArquivos((x) => ({ ...x, [a.id]: Array.from(e.target.files ?? []) }))}
                    className="text-sm file:mr-3 file:rounded-sm file:border file:border-borda file:bg-cinza-claro file:px-3 file:py-2 file:text-sm"
                  />
                  {fs.length > 0 && <span className="text-xs font-normal text-cinza-medio">{fs.map((f) => f.name).join(", ")}</span>}
                </label>
              );
            })}
          </section>

          <section className="flex flex-col gap-4 border border-borda bg-white p-6">
            <label className="flex items-start gap-3 text-sm leading-relaxed text-cinza-escuro">
              <input type="checkbox" name="consentimento" value="sim" required className="mt-1 h-4 w-4 shrink-0 accent-trinitas-profundo" />
              Autorizo a Trinitas a guardar e usar estes dados e documentos para a minha contratação e para a gestão da relação de
              trabalho, conforme a Lei Geral de Proteção de Dados (LGPD). Os dados ficam visíveis apenas para a direção da escola e para mim.
            </label>
            {erro && (
              <p role="alert" className="rounded-sm bg-alerta-suave px-4 py-3 text-sm text-alerta-texto">
                {erro}
              </p>
            )}
            <div className="flex flex-wrap items-center gap-4">
              <button type="submit" disabled={etapa === "enviando"} className={botao}>
                {etapa === "enviando" ? "Enviando..." : "Enviar cadastro"}
              </button>
              {progresso && (
                <span role="status" className="text-sm text-cinza-medio">
                  {progresso}
                </span>
              )}
            </div>
          </section>
        </>
      )}
    </form>
  );
}
