import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { criarClienteServidor } from "@/lib/supabase/server";
import { nomeFuncoes, perfilAtual, tem, type Papel } from "@/lib/dados";
import { CAMPOS_CADASTRO, type Cadastro } from "@/lib/cadastro";
import { anexosDoCadastro } from "@/lib/cadastro-servidor";
import FichaCadastro from "@/components/cadastro/ficha";
import BotaoEnviar from "@/components/botao-enviar";
import { RotuloLink } from "@/components/link-status";
import { arquivarCadastro, salvarCadastro, vincularCadastro } from "../actions";

export const metadata: Metadata = { title: "Cadastro da equipe" };

export default async function CadastroPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ ok?: string; erro?: string }>;
}) {
  const perfil = await perfilAtual();
  if (!tem(perfil, "direcao")) redirect("/");
  const { id } = await params;
  const { ok, erro } = await searchParams;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();

  const supabase = await criarClienteServidor();
  const [{ data: c }, { data: ps }, { data: usados }] = await Promise.all([
    supabase.from("cadastros_equipe").select(CAMPOS_CADASTRO).eq("id", id).maybeSingle(),
    supabase.from("perfis").select("id, nome, email, funcoes").eq("ativo", true).order("nome"),
    supabase.from("cadastros_equipe").select("perfil_id").not("perfil_id", "is", null),
  ]);
  if (!c) notFound();
  const cadastro = c as Cadastro;
  const arquivos = await anexosDoCadastro(supabase, cadastro.pasta_anexos);
  const ocupados = new Set((usados ?? []).map((x) => x.perfil_id as string));
  const pessoas = (ps ?? []) as { id: string; nome: string; email: string; funcoes: Papel[] }[];
  const vinculado = pessoas.find((p) => p.id === cadastro.perfil_id);
  const livres = pessoas.filter((p) => !ocupados.has(p.id) || p.id === cadastro.perfil_id);

  return (
    <div className="flex max-w-4xl flex-col gap-6">
      <header className="flex flex-col gap-1.5 border-b border-borda pb-6">
        <Link href="/equipe" className="text-[13px] font-medium text-trinitas-profundo">
          <RotuloLink>Voltar aos cadastros</RotuloLink>
        </Link>
        <h1 className="text-3xl">{cadastro.nome}</h1>
        <span className="text-[13px] text-cinza-medio">
          {cadastro.email} · {cadastro.telefone}
          {cadastro.arquivado && " · arquivado"}
        </span>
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

      <section className="flex flex-col gap-4 border border-borda bg-white p-6">
        <h2 className="text-xl">Vínculo com o perfil no Magister</h2>
        <p className="text-sm text-cinza-escuro">
          {vinculado
            ? `Vinculado a ${vinculado.nome} (${vinculado.email}, ${nomeFuncoes(vinculado.funcoes)}). A pessoa vê e atualiza estes dados em Meus dados.`
            : "Ainda sem vínculo. Depois que a pessoa entrar no Magister com a conta da escola pela primeira vez, escolha o perfil dela aqui."}
        </p>
        <form action={vincularCadastro} className="flex flex-wrap items-center gap-3">
          <input type="hidden" name="id" value={cadastro.id} />
          <select
            name="perfil_id"
            defaultValue={cadastro.perfil_id ?? ""}
            aria-label="Perfil vinculado"
            className="min-w-72 rounded-sm border border-borda bg-white px-3 py-2.5 text-sm"
          >
            <option value="">Sem vínculo</option>
            {livres.map((p) => (
              <option key={p.id} value={p.id}>
                {p.nome} · {p.email}
              </option>
            ))}
          </select>
          <BotaoEnviar className="rounded-sm border border-borda px-4 py-2.5 text-sm font-medium hover:bg-cinza-claro">Salvar vínculo</BotaoEnviar>
        </form>
        <form action={arquivarCadastro} className="border-t border-borda pt-4">
          <input type="hidden" name="id" value={cadastro.id} />
          <input type="hidden" name="arquivado" value={cadastro.arquivado ? "nao" : "sim"} />
          <BotaoEnviar className="rounded-sm border border-borda px-4 py-2 text-[13px] font-medium text-cinza-escuro hover:bg-cinza-claro">
            {cadastro.arquivado ? "Reativar cadastro" : "Arquivar cadastro (não contratado ou desligado)"}
          </BotaoEnviar>
        </form>
      </section>

      <FichaCadastro cadastro={cadastro} arquivos={arquivos} acao={salvarCadastro} voltar={`/equipe/${cadastro.id}`} />
    </div>
  );
}
