import type { SupabaseClient } from "@supabase/supabase-js";
import { anexosDo, BUCKET, categoriaDoArquivo, nomeOriginal, type Cadastro } from "@/lib/cadastro";

export type ArquivoAnexo = { caminho: string; categoria: string; nome: string; enviadoEm: string | null; url: string | null };

/** Lista os anexos de um cadastro, com links temporários (10 min) para abrir. */
export async function anexosDoCadastro(supabase: SupabaseClient, pasta: string): Promise<ArquivoAnexo[]> {
  const { data } = await supabase.storage.from(BUCKET).list(pasta, { limit: 100, sortBy: { column: "created_at", order: "asc" } });
  const itens = (data ?? []).filter((x) => x.id);
  if (!itens.length) return [];
  const caminhos = itens.map((x) => `${pasta}/${x.name}`);
  const { data: urls } = await supabase.storage.from(BUCKET).createSignedUrls(caminhos, 600);
  const porCaminho = new Map((urls ?? []).map((u) => [u.path, u.signedUrl]));
  return itens.map((x, i) => ({
    caminho: caminhos[i],
    categoria: categoriaDoArquivo(caminhos[i]),
    nome: nomeOriginal(caminhos[i]),
    enviadoEm: x.created_at ?? null,
    url: porCaminho.get(caminhos[i]) ?? null,
  }));
}

/** Documentos obrigatórios que ainda não foram anexados. */
export function anexosFaltando(c: Pick<Cadastro, "tipo" | "funcao">, arquivos: ArquivoAnexo[]) {
  const tem = new Set(arquivos.map((a) => a.categoria));
  return anexosDo(c.tipo).filter((a) => a.obrigatorio(c.tipo, c.funcao) && !tem.has(a.id));
}
