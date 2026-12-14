import { criarClienteServidor } from "@/lib/supabase/server";
import { perfilAtual } from "@/lib/dados";
import { dataHora, NOME_STATUS_PEDIDO, vePedidos, type Pedido } from "@/lib/pedidos";

/** Planilha (CSV para Excel/Google Planilhas) com os pedidos, um item por linha. */
export async function GET() {
  const perfil = await perfilAtual();
  if (!vePedidos(perfil)) return new Response("Sem permissão.", { status: 403 });

  const supabase = await criarClienteServidor();
  const { data, error } = await supabase
    .from("pedidos_materiais")
    .select("*")
    .order("criado_em", { ascending: true });
  if (error) return new Response("Erro ao ler os pedidos.", { status: 500 });

  const cel = (v: unknown) => {
    const s = v == null ? "" : String(v);
    // Evita que o Excel interprete o texto como fórmula.
    const seguro = /^[=+\-@]/.test(s) ? "'" + s : s;
    return `"${seguro.replace(/"/g, '""')}"`;
  };
  const num = (v: number | string) => Number(v).toFixed(2).replace(".", ",");

  const linhas = [
    ["Data", "Situação", "Série", "Aluno", "Responsável", "Telefone", "E-mail", "Item", "Disciplina", "Editora", "Valor do item", "Total do pedido", "Parcelas", "Observações"],
  ];
  for (const p of (data ?? []) as Pedido[]) {
    for (const i of p.itens ?? []) {
      linhas.push([
        dataHora(p.criado_em),
        NOME_STATUS_PEDIDO[p.status] ?? p.status,
        p.serie,
        p.aluno,
        p.responsavel,
        p.telefone,
        p.email ?? "",
        i.item,
        i.disciplina ?? "",
        i.editora ?? "",
        num(i.valor),
        num(p.total),
        p.parcelas ? `${p.parcelas}x` : "",
        p.observacoes ?? "",
      ]);
    }
  }

  const csv = "﻿" + linhas.map((l) => l.map(cel).join(";")).join("\r\n");
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="pedidos-materiais.csv"',
      "Cache-Control": "no-store",
    },
  });
}
