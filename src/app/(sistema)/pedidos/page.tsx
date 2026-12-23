import type { Metadata } from "next";
import Link from "next/link";
import { criarClienteServidor } from "@/lib/supabase/server";
import { perfilAtual } from "@/lib/dados";
import {
  dataHora,
  linkWhatsApp,
  NOME_STATUS_PEDIDO,
  reais,
  STATUS_PEDIDO,
  vePedidos,
  type Pedido,
  type StatusPedido,
} from "@/lib/pedidos";
import BotaoEnviar from "@/components/botao-enviar";
import { atualizarStatus } from "./actions";

export const metadata: Metadata = { title: "Pedidos de materiais" };

const COR_STATUS: Record<StatusPedido, string> = {
  novo: "bg-lima-suave text-lima-texto",
  confirmado: "bg-trinitas-suave text-trinitas-texto",
  pago: "bg-trinitas-suave text-trinitas-texto",
  entregue: "bg-cinza-claro text-cinza-escuro",
  cancelado: "bg-alerta-suave text-alerta-texto",
};

export default async function PedidosPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; serie?: string; ok?: string; erro?: string }>;
}) {
  const perfil = await perfilAtual();
  if (!vePedidos(perfil)) {
    return (
      <div className="max-w-2xl">
        <h1 className="text-3xl">Pedidos de materiais</h1>
        <p className="mt-4 text-cinza-escuro">Esta área é da direção, da coordenação e da secretaria.</p>
      </div>
    );
  }

  const sp = await searchParams;
  const filtroStatus = STATUS_PEDIDO.includes(sp.status as StatusPedido) ? (sp.status as StatusPedido) : "";
  const supabase = await criarClienteServidor();
  const { data, error } = await supabase
    .from("pedidos_materiais")
    .select("*")
    .order("criado_em", { ascending: false });
  const todos = (data ?? []) as Pedido[];

  const series = [...new Set(todos.map((p) => p.serie))].sort((a, b) => a.localeCompare(b, "pt-BR", { numeric: true }));
  const filtroSerie = series.includes(sp.serie ?? "") ? sp.serie! : "";
  const pedidos = todos.filter((p) => (!filtroStatus || p.status === filtroStatus) && (!filtroSerie || p.serie === filtroSerie));

  const ativos = todos.filter((p) => p.status !== "cancelado");
  const valorAtivo = ativos.reduce((s, p) => s + Number(p.total), 0);
  const conta = (s: StatusPedido) => todos.filter((p) => p.status === s).length;

  const filtros = new URLSearchParams();
  if (filtroStatus) filtros.set("status", filtroStatus);
  if (filtroSerie) filtros.set("serie", filtroSerie);

  return (
    <div className="flex max-w-5xl flex-col gap-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl">Pedidos de materiais</h1>
          <p className="mt-2 max-w-2xl text-cinza-escuro">
            Encomendas que as famílias fazem pelo formulário do site (Materiais 2027). Cada pedido novo aparece aqui na hora.
          </p>
        </div>
        <a
          href="/pedidos/exportar"
          className="rounded-sm border border-borda bg-white px-4 py-2.5 text-sm font-medium hover:bg-cinza-claro"
        >
          Baixar planilha
        </a>
      </header>

      {sp.ok && (
        <p role="status" className="rounded-sm border border-trinitas bg-trinitas-suave px-4 py-3 text-sm text-trinitas-texto">
          {sp.ok}
        </p>
      )}
      {(sp.erro || error) && (
        <p role="alert" className="rounded-sm bg-alerta-suave px-4 py-3 text-sm text-alerta-texto">
          {sp.erro ?? "Não foi possível carregar os pedidos."}
        </p>
      )}

      <section className="grid grid-cols-[repeat(auto-fit,minmax(130px,1fr))] gap-3" aria-label="Resumo dos pedidos">
        <Numero rotulo="Pedidos" valor={String(ativos.length)} nota="sem contar cancelados" />
        <Numero rotulo="Valor encomendado" valor={reais(valorAtivo)} nota="sem contar cancelados" />
        {(["novo", "confirmado", "pago", "entregue"] as StatusPedido[]).map((s) => (
          <Numero key={s} rotulo={NOME_STATUS_PEDIDO[s]} valor={String(conta(s))} />
        ))}
      </section>

      <form method="get" className="flex flex-wrap items-end gap-3 border-y border-borda py-4 text-sm">
        <label className="flex flex-col gap-1">
          <span className="text-cinza-escuro">Situação</span>
          <select name="status" defaultValue={filtroStatus} className="rounded-sm border border-borda bg-white px-3 py-2">
            <option value="">Todas</option>
            {STATUS_PEDIDO.map((s) => (
              <option key={s} value={s}>
                {NOME_STATUS_PEDIDO[s]}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-cinza-escuro">Série</span>
          <select name="serie" defaultValue={filtroSerie} className="rounded-sm border border-borda bg-white px-3 py-2">
            <option value="">Todas</option>
            {series.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>
        <button type="submit" className="rounded-sm border-2 border-trinitas-profundo bg-trinitas-profundo px-4 py-2 font-medium text-white hover:bg-trinitas-hover">
          Filtrar
        </button>
        {(filtroStatus || filtroSerie) && (
          <Link href="/pedidos" className="px-2 py-2 text-trinitas-texto underline">
            Limpar
          </Link>
        )}
      </form>

      {pedidos.length === 0 ? (
        <p className="text-cinza-escuro">
          {todos.length === 0 ? "Nenhum pedido recebido ainda." : "Nenhum pedido com esses filtros."}
        </p>
      ) : (
        <ul className="flex flex-col gap-4">
          {pedidos.map((p) => {
            const zap = linkWhatsApp(p.telefone);
            return (
              <li key={p.id} className="rounded-sm border border-borda bg-white p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-[13px] text-cinza-medio">
                      {dataHora(p.criado_em)} · {p.serie}
                    </p>
                    <h2 className="mt-1 font-display text-xl">{p.aluno}</h2>
                    <p className="mt-1 text-sm text-cinza-escuro">
                      Responsável: {p.responsavel} ·{" "}
                      {zap ? (
                        <a href={zap} target="_blank" rel="noreferrer" className="text-trinitas-texto underline">
                          {p.telefone}
                        </a>
                      ) : (
                        p.telefone
                      )}
                      {p.email && (
                        <>
                          {" · "}
                          <a href={`mailto:${p.email}`} className="text-trinitas-texto underline [overflow-wrap:anywhere]">
                            {p.email}
                          </a>
                        </>
                      )}
                    </p>
                  </div>
                  <span className={`rounded-sm px-2.5 py-1 text-xs font-semibold ${COR_STATUS[p.status]}`}>
                    {NOME_STATUS_PEDIDO[p.status]}
                  </span>
                </div>

                <div className="mt-4 overflow-x-auto">
                  <table className="w-full text-sm">
                    <tbody>
                      {(p.itens ?? []).map((i, n) => (
                        <tr key={n} className="border-t border-borda">
                          <td className="py-2 pr-3">
                            {i.item}
                            {(i.disciplina || i.editora) && (
                              <span className="block text-[13px] text-cinza-medio">
                                {[i.disciplina, i.editora].filter(Boolean).join(" · ")}
                              </span>
                            )}
                          </td>
                          <td className="py-2 text-right whitespace-nowrap tabular-nums">{reais(i.valor)}</td>
                        </tr>
                      ))}
                      <tr className="border-t-2 border-carvao font-semibold">
                        <td className="py-2 pr-3">
                          Total{p.parcelas ? ` · boleto em ${p.parcelas}x de ${reais(Number(p.total) / p.parcelas)}` : ""}
                        </td>
                        <td className="py-2 text-right whitespace-nowrap tabular-nums">{reais(p.total)}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                {p.observacoes && (
                  <p className="mt-3 rounded-sm bg-cinza-claro px-3 py-2 text-sm">
                    <span className="font-semibold">Observações: </span>
                    {p.observacoes}
                  </p>
                )}

                <form action={atualizarStatus} className="mt-4 flex flex-wrap items-center gap-2 text-sm">
                  <input type="hidden" name="id" value={p.id} />
                  <input type="hidden" name="aluno" value={p.aluno} />
                  <input type="hidden" name="filtros" value={filtros.toString()} />
                  <label htmlFor={`status-${p.id}`} className="text-cinza-escuro">
                    Situação
                  </label>
                  <select
                    id={`status-${p.id}`}
                    name="status"
                    defaultValue={p.status}
                    className="rounded-sm border border-borda bg-white px-3 py-2"
                  >
                    {STATUS_PEDIDO.map((s) => (
                      <option key={s} value={s}>
                        {NOME_STATUS_PEDIDO[s]}
                      </option>
                    ))}
                  </select>
                  <BotaoEnviar className="rounded-sm border border-borda px-4 py-2 font-medium hover:bg-cinza-claro">
                    Salvar
                  </BotaoEnviar>
                  <Link href={`/pedidos/${p.id}`} className="ml-auto px-2 py-2 font-medium text-trinitas-texto underline">
                    Editar pedido
                  </Link>
                </form>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

function Numero({ rotulo, valor, nota }: { rotulo: string; valor: string; nota?: string }) {
  return (
    <div className="rounded-sm border border-borda bg-white px-4 py-3">
      <p className="text-[13px] text-cinza-escuro">{rotulo}</p>
      <p className="mt-1 font-display text-2xl whitespace-nowrap">{valor}</p>
      {nota && <p className="text-xs text-cinza-medio">{nota}</p>}
    </div>
  );
}
