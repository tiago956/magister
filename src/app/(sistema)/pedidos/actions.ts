"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { criarClienteServidor } from "@/lib/supabase/server";
import { perfilAtual } from "@/lib/dados";
import { MAX_PARCELAS, NOME_STATUS_PEDIDO, STATUS_PEDIDO, vePedidos, type ItemPedido, type StatusPedido } from "@/lib/pedidos";

const UUID = /^[0-9a-f-]{36}$/i;

function voltar(filtros: string, tipo: "ok" | "erro", msg: string): never {
  revalidatePath("/pedidos");
  const f = new URLSearchParams(filtros);
  f.delete("ok");
  f.delete("erro");
  f.set(tipo, msg);
  redirect(`/pedidos?${f.toString()}`);
}

export async function atualizarStatus(form: FormData) {
  const perfil = await perfilAtual();
  if (!perfil) redirect("/login");
  const filtros = String(form.get("filtros") ?? "");
  if (!vePedidos(perfil)) voltar(filtros, "erro", "Só a direção, a coordenação e a secretaria podem atualizar pedidos.");

  const id = String(form.get("id") ?? "");
  const status = String(form.get("status") ?? "") as StatusPedido;
  const aluno = String(form.get("aluno") ?? "").slice(0, 120);
  if (!UUID.test(id)) voltar(filtros, "erro", "Pedido não encontrado.");
  if (!STATUS_PEDIDO.includes(status)) voltar(filtros, "erro", "Escolha uma situação válida.");

  const supabase = await criarClienteServidor();
  const { data, error } = await supabase.from("pedidos_materiais").update({ status }).eq("id", id).select("id");
  if (error) voltar(filtros, "erro", "Não foi possível salvar: " + error.message.split("\n")[0]);
  if (!data?.length) voltar(filtros, "erro", "Pedido não encontrado ou sem permissão para alterá-lo.");

  voltar(filtros, "ok", `Pedido ${aluno ? `de ${aluno} ` : ""}marcado como ${NOME_STATUS_PEDIDO[status].toLowerCase()}.`);
}

const texto = (form: FormData, campo: string, max: number) => String(form.get(campo) ?? "").trim().slice(0, max);

/** Lê e confere a lista de itens que o formulário de edição envia em JSON. */
function lerItens(bruto: string): ItemPedido[] | null {
  let lista: unknown;
  try {
    lista = JSON.parse(bruto);
  } catch {
    return null;
  }
  if (!Array.isArray(lista) || lista.length > 40) return null;
  const itens: ItemPedido[] = [];
  for (const x of lista) {
    if (!x || typeof x !== "object") return null;
    const r = x as Record<string, unknown>;
    const item = String(r.item ?? "").trim().slice(0, 200);
    if (typeof r.valor !== "number") return null;
    const valor = Math.round(r.valor * 100) / 100;
    if (!item || !Number.isFinite(valor) || valor < 0 || valor > 10000) return null;
    itens.push({
      disciplina: String(r.disciplina ?? "").trim().slice(0, 80),
      item,
      editora: String(r.editora ?? "").trim().slice(0, 80),
      valor,
    });
  }
  return itens;
}

export async function salvarPedido(form: FormData) {
  const perfil = await perfilAtual();
  if (!perfil) redirect("/login");
  const id = String(form.get("id") ?? "");
  if (!UUID.test(id)) redirect("/pedidos?erro=" + encodeURIComponent("Pedido não encontrado."));
  const erro = (msg: string): never => redirect(`/pedidos/${id}?erro=${encodeURIComponent(msg)}`);
  if (!vePedidos(perfil)) erro("Só a direção, a coordenação e a secretaria podem editar pedidos.");

  const serie = texto(form, "serie", 40);
  const aluno = texto(form, "aluno", 120);
  const responsavel = texto(form, "responsavel", 120);
  const telefone = texto(form, "telefone", 30);
  const email = texto(form, "email", 160);
  const observacoes = texto(form, "observacoes", 1000);
  const parcelas = Number(form.get("parcelas"));
  const itens = lerItens(String(form.get("itens") ?? ""));

  if (!serie) erro("Escolha a série.");
  if (aluno.length < 2 || responsavel.length < 2) erro("Preencha o nome do aluno e do responsável.");
  if (telefone.replace(/\D/g, "").length < 10) erro("Informe o WhatsApp com DDD.");
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) erro("O e-mail não parece válido.");
  if (!Number.isInteger(parcelas) || parcelas < 1 || parcelas > MAX_PARCELAS) erro("Escolha a forma de pagamento.");
  if (!itens) erro("Algum item está sem nome ou com valor inválido.");
  if (!itens!.length) erro("O pedido precisa de pelo menos um item. Para desistir do pedido, marque a situação como cancelado.");

  const total = Math.round(itens!.reduce((s, i) => s + i.valor, 0) * 100) / 100;
  const supabase = await criarClienteServidor();
  const { data, error } = await supabase
    .from("pedidos_materiais")
    .update({ serie, aluno, responsavel, telefone, email: email || null, observacoes: observacoes || null, parcelas, itens, total })
    .eq("id", id)
    .select("id, email_atualizar_em");
  if (error) erro("Não foi possível salvar: " + error.message.split("\n")[0]);
  if (!data?.length) erro("Pedido não encontrado ou sem permissão para alterá-lo.");

  revalidatePath("/pedidos");
  const aviso = data![0].email_atualizar_em
    ? " A família recebe por e-mail o pedido atualizado em cerca de 10 minutos."
    : "";
  redirect("/pedidos?ok=" + encodeURIComponent(`Pedido de ${aluno} salvo.${aviso}`));
}
