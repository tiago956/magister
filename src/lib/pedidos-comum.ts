/** Partes dos pedidos que também rodam no navegador (sem acesso ao banco). */

export const MAX_PARCELAS = 3;

export function reais(v: number | string) {
  return Number(v).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}
