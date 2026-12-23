import type { Metadata } from "next";
import { criarClienteServidor } from "@/lib/supabase/server";
import { nomeFuncoes, perfilAtual } from "@/lib/dados";
import { CAMPOS_CADASTRO, type Cadastro } from "@/lib/cadastro";
import { anexosDoCadastro } from "@/lib/cadastro-servidor";
import FichaCadastro from "@/components/cadastro/ficha";
import { salvarCadastro } from "../equipe/actions";

export const metadata: Metadata = { title: "Meus dados" };

export default async function MeusDadosPage({ searchParams }: { searchParams: Promise<{ ok?: string; erro?: string }> }) {
  const perfil = (await perfilAtual())!;
  const { ok, erro } = await searchParams;
  const supabase = await criarClienteServidor();
  const { data } = await supabase.from("cadastros_equipe").select(CAMPOS_CADASTRO).eq("perfil_id", perfil.id).maybeSingle();
  const cadastro = data as Cadastro | null;
  const arquivos = cadastro ? await anexosDoCadastro(supabase, cadastro.pasta_anexos) : [];

  return (
    <div className="flex max-w-4xl flex-col gap-6">
      <header className="flex flex-col gap-1.5 border-b border-borda pb-6">
        <span className="text-[13px] text-cinza-medio">
          {perfil.email} · {nomeFuncoes(perfil.funcoes)}
        </span>
        <h1 className="text-3xl">Meus dados</h1>
        <p className="text-sm text-cinza-medio">Só você e a direção da escola veem estas informações.</p>
      </header>

      {ok && (
        <p role="status" className="rounded-sm border border-trinitas bg-trinitas-suave px-4 py-3 text-sm text-trinitas-texto">
          {ok}
        </p>
      )}
      {erro && (
        <p role="alert" className="rounded-sm border border-alerta-texto/40 bg-alerta-suave px-4 py-3 text-sm text-alerta-texto">
          {erro}
        </p>
      )}

      {cadastro ? (
        <FichaCadastro cadastro={cadastro} arquivos={arquivos} acao={salvarCadastro} voltar="/meus-dados" />
      ) : (
        <p className="border border-borda bg-white p-6 leading-relaxed text-cinza-escuro">
          Seu cadastro ainda não está ligado ao seu acesso. Se você já preencheu o formulário de cadastro da equipe, a direção vai fazer essa
          ligação em breve; se ainda não preencheu, peça o link à direção.
        </p>
      )}
    </div>
  );
}
