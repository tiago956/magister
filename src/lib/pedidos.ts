import type { Perfil } from "@/lib/dados";
import { tem } from "@/lib/dados";

/** Encomendas de material feitas pelas famílias no site (trinitasvillabranca.com.br/materiais-2027). */

export type StatusPedido = "novo" | "confirmado" | "pago" | "entregue" | "cancelado";

export const STATUS_PEDIDO: StatusPedido[] = ["novo", "confirmado", "pago", "entregue", "cancelado"];

export const NOME_STATUS_PEDIDO: Record<StatusPedido, string> = {
  novo: "Novo",
  confirmado: "Confirmado",
  pago: "Pago",
  entregue: "Entregue",
  cancelado: "Cancelado",
};

export type ItemPedido = { item: string; valor: number; editora?: string; disciplina?: string };

export type Pedido = {
  id: string;
  criado_em: string;
  ano_letivo: number;
  serie: string;
  aluno: string;
  responsavel: string;
  telefone: string;
  email: string | null;
  itens: ItemPedido[];
  total: number | string;
  parcelas: number | null;
  observacoes: string | null;
  status: StatusPedido;
  /** "enviado" quando a confirmação já foi para o e-mail da família. */
  email_status?: string | null;
  /** Quando há um aviso de pedido atualizado esperando para sair. */
  email_atualizar_em?: string | null;
};

export { MAX_PARCELAS, reais } from "@/lib/pedidos-comum";

/** Quem vê e atualiza os pedidos (o banco confere o mesmo pela política de acesso). */
export function vePedidos(p: Perfil | null) {
  return !!p && p.ativo && tem(p, "direcao", "coordenacao", "secretaria");
}

/** Link de WhatsApp a partir do telefone digitado pela família. */
export function linkWhatsApp(tel: string) {
  let d = tel.replace(/\D/g, "");
  if (d.length === 10 || d.length === 11) d = "55" + d;
  return d.length >= 12 ? `https://wa.me/${d}` : null;
}

export function dataHora(iso: string) {
  return new Date(iso).toLocaleString("pt-BR", {
    timeZone: "America/Sao_Paulo",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}
