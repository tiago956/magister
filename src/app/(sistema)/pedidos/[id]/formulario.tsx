"use client";

import { useState } from "react";
import Link from "next/link";
import BotaoEnviar from "@/components/botao-enviar";
import { MAX_PARCELAS, reais } from "@/lib/pedidos-comum";
import type { ItemPedido, Pedido } from "@/lib/pedidos";
import { salvarPedido } from "../actions";

type Linha = { chave: number; disciplina: string; item: string; editora: string; valor: string };
type Catalogo = { serie: string; itens: Required<ItemPedido>[] }[];

let proxima = 0;
const linha = (i: Partial<ItemPedido>): Linha => ({
  chave: proxima++,
  disciplina: i.disciplina ?? "",
  item: i.item ?? "",
  editora: i.editora ?? "",
  valor: i.valor == null ? "" : String(i.valor).replace(".", ","),
});
/** Aceita "1.234,56", "150,84" e "150.84". */
const numero = (v: string) => {
  const t = v.replace(/[R$\s]/g, "");
  return Number(t.includes(",") ? t.replace(/\./g, "").replace(",", ".") : t);
};

const campo = "rounded-sm border border-borda bg-white px-3 py-2 text-base";

export default function FormularioPedido({ pedido, catalogo }: { pedido: Pedido; catalogo: Catalogo }) {
  const [serie, setSerie] = useState(pedido.serie);
  const [parcelas, setParcelas] = useState(String(pedido.parcelas ?? 1));
  const [linhas, setLinhas] = useState<Linha[]>(() => (pedido.itens ?? []).map(linha));

  const series = catalogo.map((c) => c.serie);
  if (!series.includes(pedido.serie)) series.unshift(pedido.serie);
  const doCatalogo = (catalogo.find((c) => c.serie === serie)?.itens ?? []).filter(
    (c) => !linhas.some((l) => l.item.trim() === c.item),
  );

  const total = Math.round(linhas.reduce((s, l) => s + (numero(l.valor) || 0), 0) * 100) / 100;
  const n = Number(parcelas) || 1;
  const itensJson = JSON.stringify(
    linhas.map((l) => ({ disciplina: l.disciplina, item: l.item, editora: l.editora, valor: numero(l.valor) })),
  );

  const muda = (chave: number, k: keyof Omit<Linha, "chave">, v: string) =>
    setLinhas((ls) => ls.map((l) => (l.chave === chave ? { ...l, [k]: v } : l)));

  return (
    <form action={salvarPedido} className="flex flex-col gap-6">
      <input type="hidden" name="id" value={pedido.id} />
      <input type="hidden" name="itens" value={itensJson} />

      <fieldset className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <legend className="mb-2 font-display text-xl">Aluno e família</legend>
        <label className="flex flex-col gap-1 text-sm">
          <span className="font-medium">Série em 2027</span>
          <select name="serie" value={serie} onChange={(e) => setSerie(e.target.value)} className={campo}>
            {series.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-sm">
          <span className="font-medium">Nome do aluno</span>
          <input name="aluno" defaultValue={pedido.aluno} required maxLength={120} className={campo} />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          <span className="font-medium">Responsável</span>
          <input name="responsavel" defaultValue={pedido.responsavel} required maxLength={120} className={campo} />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          <span className="font-medium">WhatsApp</span>
          <input name="telefone" type="tel" defaultValue={pedido.telefone} required maxLength={30} className={campo} />
        </label>
        <label className="flex flex-col gap-1 text-sm sm:col-span-2">
          <span className="font-medium">E-mail</span>
          <input name="email" type="email" defaultValue={pedido.email ?? ""} maxLength={160} className={campo} />
        </label>
      </fieldset>

      <fieldset className="flex flex-col gap-3">
        <legend className="mb-2 font-display text-xl">Itens do pedido</legend>
        {linhas.length === 0 && <p className="text-sm text-cinza-escuro">Nenhum item. Inclua pelo menos um.</p>}
        <ul className="flex flex-col gap-3">
          {linhas.map((l, i) => (
            <li key={l.chave} className="grid grid-cols-1 gap-2 rounded-sm border border-borda bg-white p-3 sm:grid-cols-[minmax(0,1fr)_8rem_auto]">
              <label className="flex min-w-0 flex-col gap-1 text-sm">
                <span className="text-cinza-escuro">Item {i + 1}</span>
                <input value={l.item} onChange={(e) => muda(l.chave, "item", e.target.value)} required maxLength={200} className={campo} />
              </label>
              <label className="flex flex-col gap-1 text-sm">
                <span className="text-cinza-escuro">Valor (R$)</span>
                <input
                  value={l.valor}
                  onChange={(e) => muda(l.chave, "valor", e.target.value)}
                  inputMode="decimal"
                  required
                  pattern="\d{1,3}(\.\d{3})*(,\d{1,2})?|\d+([.,]\d{1,2})?"
                  title="Valor em reais, por exemplo 150,84"
                  className={campo + " text-right tabular-nums"}
                />
              </label>
              <button
                type="button"
                onClick={() => setLinhas((ls) => ls.filter((x) => x.chave !== l.chave))}
                className="self-end rounded-sm border border-borda px-3 py-2 text-sm text-alerta-texto hover:bg-alerta-suave"
              >
                Retirar
              </button>
              <div className="grid grid-cols-2 gap-2 sm:col-span-3">
                <input
                  aria-label={`Disciplina do item ${i + 1}`}
                  placeholder="Disciplina"
                  value={l.disciplina}
                  onChange={(e) => muda(l.chave, "disciplina", e.target.value)}
                  maxLength={80}
                  className={campo + " text-sm"}
                />
                <input
                  aria-label={`Editora do item ${i + 1}`}
                  placeholder="Editora"
                  value={l.editora}
                  onChange={(e) => muda(l.chave, "editora", e.target.value)}
                  maxLength={80}
                  className={campo + " text-sm"}
                />
              </div>
            </li>
          ))}
        </ul>

        <div className="flex flex-wrap items-end gap-2">
          {doCatalogo.length > 0 && (
            <label className="flex min-w-0 flex-1 flex-col gap-1 text-sm">
              <span className="text-cinza-escuro">Incluir material da escola ({serie})</span>
              <select
                value=""
                onChange={(e) => {
                  const c = doCatalogo[Number(e.target.value)];
                  if (c) setLinhas((ls) => [...ls, linha(c)]);
                }}
                className={campo}
              >
                <option value="">Escolha um material…</option>
                {doCatalogo.map((c, k) => (
                  <option key={c.item} value={k}>
                    {c.item} · {reais(c.valor)}
                  </option>
                ))}
              </select>
            </label>
          )}
          <button
            type="button"
            onClick={() => setLinhas((ls) => [...ls, linha({})])}
            className="rounded-sm border border-borda bg-white px-4 py-2 text-sm font-medium hover:bg-cinza-claro"
          >
            Adicionar outro item
          </button>
        </div>
      </fieldset>

      <fieldset className="flex flex-col gap-3">
        <legend className="mb-2 font-display text-xl">Pagamento</legend>
        <label className="flex max-w-xs flex-col gap-1 text-sm">
          <span className="font-medium">Forma de pagamento</span>
          <select name="parcelas" value={parcelas} onChange={(e) => setParcelas(e.target.value)} className={campo}>
            {Array.from({ length: MAX_PARCELAS }, (_, k) => k + 1).map((k) => (
              <option key={k} value={k}>
                {k === 1 ? "Boleto à vista (1x)" : `Boleto em ${k}x sem juros`}
              </option>
            ))}
          </select>
        </label>
        <p className="flex flex-wrap items-baseline justify-between gap-2 rounded-sm bg-trinitas-profundo px-4 py-3 text-white">
          <span>
            Total do pedido
            {n > 1 && total > 0 && <span className="block text-sm opacity-80">{`${n}x de ${reais(Math.round((total / n) * 100) / 100)} no boleto`}</span>}
          </span>
          <strong className="font-display text-2xl tabular-nums">{reais(total)}</strong>
        </p>
      </fieldset>

      <label className="flex flex-col gap-1 text-sm">
        <span className="font-medium">Observações</span>
        <textarea name="observacoes" defaultValue={pedido.observacoes ?? ""} maxLength={1000} rows={3} className={campo} />
      </label>

      <div className="flex flex-wrap items-center gap-3 border-t border-borda pt-5">
        <BotaoEnviar className="rounded-sm border-2 border-trinitas-profundo bg-trinitas-profundo px-5 py-2.5 font-medium text-white hover:bg-trinitas-hover">
          Salvar pedido
        </BotaoEnviar>
        <Link href="/pedidos" className="px-2 py-2 text-sm text-trinitas-texto underline">
          Cancelar
        </Link>
      </div>
    </form>
  );
}
