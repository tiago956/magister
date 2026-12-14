"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { criarClienteServidor } from "@/lib/supabase/server";
import { perfilAtual } from "@/lib/dados";
import { NOME_STATUS_PEDIDO, STATUS_PEDIDO, vePedidos, type StatusPedido } from "@/lib/pedidos";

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
