import type { Metadata } from "next";
import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { criarClienteServidor } from "@/lib/supabase/server";
import { perfilAtual, tem } from "@/lib/dados";
import { CAMPOS_CADASTRO, formatarCpf, NOME_FUNCAO, NOME_TIPO, type Cadastro } from "@/lib/cadastro";
import { anexosDoCadastro, anexosFaltando } from "@/lib/cadastro-servidor";
import { RotuloLink } from "@/components/link-status";

export const metadata: Metadata = { title: "Cadastros da equipe" };

function data(iso: string) {
  return new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo", day: "2-digit", month: "2-digit", year: "numeric" }).format(new Date(iso));
}

export default async function EquipePage({ searchParams }: { searchParams: Promise<{ ver?: string }> }) {
  const perfil = await perfilAtual();
  if (!tem(perfil, "direcao")) redirect("/");
  const { ver } = await searchParams;
  const filtro = ver === "arquivados" ? "arquivados" : ver === "vinculados" ? "vinculados" : "novos";

  const supabase = await criarClienteServidor();
  const [{ data: cs }, { data: ps }] = await Promise.all([
    supabase.from("cadastros_equipe").select(CAMPOS_CADASTRO).order("criado_em", { ascending: false }),
    supabase.from("perfis").select("id, nome"),
  ]);
  const todos = (cs ?? []) as Cadastro[];
  const nomeDe = new Map((ps ?? []).map((p) => [p.id as string, p.nome as string]));
  const lista = todos.filter((c) =>
    filtro === "arquivados" ? c.arquivado : filtro === "vinculados" ? !c.arquivado && c.perfil_id : !c.arquivado && !c.perfil_id,
  );
  const faltas = await Promise.all(lista.map(async (c) => anexosFaltando(c, await anexosDoCadastro(supabase, c.pasta_anexos))));

  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "magister-bice.vercel.app";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  const link = `${proto}://${host}/cadastro-equipe`;

  const contagem = {
    novos: todos.filter((c) => !c.arquivado && !c.perfil_id).length,
    vinculados: todos.filter((c) => !c.arquivado && c.perfil_id).length,
    arquivados: todos.filter((c) => c.arquivado).length,
  };

  return (
    <div className="flex max-w-6xl flex-col gap-8">
      <header className="flex flex-col gap-1.5 border-b border-borda pb-6">
        <span className="text-[13px] text-cinza-medio">Visível só para a direção</span>
        <h1 className="text-3xl">Cadastros da equipe</h1>
      </header>

      <section className="flex flex-col gap-2 border border-borda border-l-4 border-l-trinitas bg-white p-6">
        <h2 className="text-lg">Link do formulário para quem vai entrar na equipe</h2>
        <p className="text-sm leading-relaxed text-cinza-escuro">
          Envie este link à pessoa contratada (CLT ou PJ). Ela preenche sem precisar de login, e o cadastro aparece aqui em “Novos”. Depois que
          a conta dela no Magister existir, abra o cadastro e vincule ao perfil.
        </p>
        <code className="select-all break-all rounded-sm bg-cinza-claro px-3 py-2 text-sm">{link}</code>
      </section>

      <nav aria-label="Filtrar cadastros" className="flex flex-wrap gap-1.5">
        {(["novos", "vinculados", "arquivados"] as const).map((f) => (
          <Link
            key={f}
            href={f === "novos" ? "/equipe" : `/equipe?ver=${f}`}
            aria-current={filtro === f ? "page" : undefined}
            className={
              "rounded-full border px-3 py-1.5 text-xs font-medium " +
              (filtro === f ? "border-cinza-escuro bg-cinza-escuro text-white" : "border-borda text-cinza-escuro hover:bg-cinza-claro")
            }
          >
            <RotuloLink>
              {f === "novos" ? "Novos" : f === "vinculados" ? "Vinculados" : "Arquivados"} ({contagem[f]})
            </RotuloLink>
          </Link>
        ))}
      </nav>

      {lista.length === 0 ? (
        <p className="border border-borda bg-white p-6 text-cinza-escuro">Nenhum cadastro aqui.</p>
      ) : (
        <div className="overflow-x-auto border border-borda bg-white">
          <table className="w-full min-w-[760px] border-collapse text-sm">
            <thead>
              <tr className="bg-cinza-claro text-left">
                {["Nome", "Função", "Contratação", "Enviado em", "Documentos", "Vínculo"].map((t) => (
                  <th key={t} scope="col" className="border-b border-borda px-3 py-2.5 text-[13px] font-semibold">
                    {t}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {lista.map((c, i) => (
                <tr key={c.id} className="hover:bg-cinza-claro/50">
                  <td className="border-b border-borda px-3 py-3">
                    <Link href={`/equipe/${c.id}`} className="font-semibold text-trinitas-profundo underline-offset-2 hover:underline">
                      {c.nome}
                    </Link>
                    <span className="block text-xs text-cinza-medio">CPF {formatarCpf(c.cpf)}</span>
                  </td>
                  <td className="border-b border-borda px-3 py-3">{NOME_FUNCAO[c.funcao].split(" (")[0]}</td>
                  <td className="border-b border-borda px-3 py-3">{NOME_TIPO[c.tipo].replace("Contratação ", "")}</td>
                  <td className="border-b border-borda px-3 py-3 tabular-nums">{data(c.criado_em)}</td>
                  <td className="border-b border-borda px-3 py-3">
                    {faltas[i].length ? (
                      <span className="rounded-full bg-alerta-suave px-2.5 py-1 text-xs font-medium text-alerta-texto">
                        Faltam {faltas[i].length}
                      </span>
                    ) : (
                      <span className="rounded-full bg-trinitas-suave px-2.5 py-1 text-xs font-medium text-trinitas-texto">Completos</span>
                    )}
                  </td>
                  <td className="border-b border-borda px-3 py-3 text-cinza-escuro">
                    {c.perfil_id ? (nomeDe.get(c.perfil_id) ?? "Vinculado") : "Sem vínculo"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
