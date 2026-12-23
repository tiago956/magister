"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { criarClienteServidor } from "@/lib/supabase/server";
import { perfilAtual, tem } from "@/lib/dados";
import { cpfValido, lerFormulario, type TipoContratacao } from "@/lib/cadastro";

function voltar(caminho: string, tipo: "ok" | "erro", msg: string): never {
  revalidatePath("/", "layout");
  redirect(`${caminho}?${tipo}=${encodeURIComponent(msg)}`);
}

const caminhoSeguro = (v: FormDataEntryValue | null) => {
  const s = String(v ?? "");
  return s === "/meus-dados" || /^\/equipe\/[0-9a-f-]{36}$/.test(s) ? s : "/meus-dados";
};

/** Salva os dados do cadastro (a própria pessoa ou a direção; o banco confere). */
export async function salvarCadastro(form: FormData) {
  const perfil = await perfilAtual();
  if (!perfil) redirect("/login");
  const id = String(form.get("id") ?? "");
  const destino = caminhoSeguro(form.get("voltar"));

  const supabase = await criarClienteServidor();
  const { data: atual } = await supabase.from("cadastros_equipe").select("tipo, dados").eq("id", id).maybeSingle();
  if (!atual) voltar(destino, "erro", "Cadastro não encontrado.");

  const { colunas, dados, faltando } = lerFormulario(form, atual.tipo as TipoContratacao);
  if (faltando.length) voltar(destino, "erro", `Preencha: ${faltando.join(", ")}.`);
  if (!cpfValido(colunas.cpf)) voltar(destino, "erro", "O CPF informado não é válido.");

  // Preserva o registro do consentimento dado no envio.
  const anteriores = (atual.dados ?? {}) as Record<string, string>;
  if (anteriores.consentimento_em) dados.consentimento_em = anteriores.consentimento_em;

  const { error } = await supabase
    .from("cadastros_equipe")
    .update({ ...colunas, cpf: colunas.cpf.replace(/\D/g, ""), email: colunas.email.toLowerCase(), dados })
    .eq("id", id);
  if (error) voltar(destino, "erro", "Não foi possível salvar. Confira os campos e tente de novo.");
  voltar(destino, "ok", "Dados salvos.");
}

/** Direção: vincula o cadastro ao perfil de quem já tem acesso ao Magister. */
export async function vincularCadastro(form: FormData) {
  const perfil = await perfilAtual();
  if (!tem(perfil, "direcao")) throw new Error("Apenas a direção pode vincular cadastros.");
  const id = String(form.get("id") ?? "");
  const perfil_id = String(form.get("perfil_id") ?? "") || null;
  const destino = `/equipe/${id}`;

  const supabase = await criarClienteServidor();
  if (perfil_id) {
    const { data: outro } = await supabase.from("cadastros_equipe").select("id, nome").eq("perfil_id", perfil_id).neq("id", id).maybeSingle();
    if (outro) voltar(destino, "erro", `Esta pessoa já está vinculada ao cadastro de ${outro.nome}. Desvincule o outro primeiro.`);
  }
  const { error } = await supabase.from("cadastros_equipe").update({ perfil_id }).eq("id", id);
  if (error) voltar(destino, "erro", "Não foi possível alterar o vínculo.");
  voltar(destino, "ok", perfil_id ? "Cadastro vinculado. A pessoa já vê os dados em Meus dados." : "Vínculo removido.");
}

/** Direção: arquiva ou reativa um cadastro (por exemplo, candidato que não foi contratado). */
export async function arquivarCadastro(form: FormData) {
  const perfil = await perfilAtual();
  if (!tem(perfil, "direcao")) throw new Error("Apenas a direção pode arquivar cadastros.");
  const id = String(form.get("id") ?? "");
  const arquivado = form.get("arquivado") === "sim";
  const supabase = await criarClienteServidor();
  const { error } = await supabase.from("cadastros_equipe").update({ arquivado }).eq("id", id);
  if (error) voltar(`/equipe/${id}`, "erro", "Não foi possível alterar.");
  voltar(`/equipe/${id}`, "ok", arquivado ? "Cadastro arquivado." : "Cadastro reativado.");
}
