import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { criarClienteServidor } from "@/lib/supabase/server";
import { perfilAtual } from "@/lib/dados";
import { dataHora, vePedidos, type Pedido } from "@/lib/pedidos";
import { CATALOGO_2027 } from "@/lib/catalogo-materiais";
import { RotuloLink } from "@/components/link-status";
import FormularioPedido from "./formulario";

export const metadata: Metadata = { title: "Editar pedido" };

export default async function EditarPedidoPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ erro?: string }>;
}) {
  const perfil = await perfilAtual();
  if (!vePedidos(perfil)) {
    return (
      <div className="max-w-2xl">
        <h1 className="text-3xl">Editar pedido</h1>
        <p className="mt-4 text-cinza-escuro">Esta área é da direção, da coordenação e da secretaria.</p>
      </div>
    );
  }
  const { id } = await params;
  const { erro } = await searchParams;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();

  const supabase = await criarClienteServidor();
  const { data } = await supabase.from("pedidos_materiais").select("*").eq("id", id).maybeSingle();
  if (!data) notFound();
  const pedido = data as Pedido;
  const confirmado = pedido.email_status === "enviado" && !!pedido.email;

  return (
    <div className="flex max-w-3xl flex-col gap-6">
      <header className="flex flex-col gap-1.5 border-b border-borda pb-6">
        <Link href="/pedidos" className="text-[13px] font-medium text-trinitas-profundo">
          <RotuloLink>Voltar aos pedidos</RotuloLink>
        </Link>
        <h1 className="text-3xl">Editar pedido de {pedido.aluno}</h1>
        <span className="text-[13px] text-cinza-medio">
          Feito em {dataHora(pedido.criado_em)} · {pedido.serie}
        </span>
      </header>

      {erro && (
        <p role="alert" className="rounded-sm bg-alerta-suave px-4 py-3 text-sm text-alerta-texto">
          {erro}
        </p>
      )}

      <p className="rounded-sm border border-borda bg-cinza-claro px-4 py-3 text-sm">
        {confirmado
          ? "A família já recebeu a confirmação deste pedido. Se você mudar itens, valores, parcelas, série, nome do aluno ou e-mail, ela recebe um e-mail com o que mudou e o pedido completo, 10 minutos depois da última alteração. Mudanças só nas observações, no responsável ou no telefone não geram e-mail."
          : "A confirmação deste pedido ainda não foi enviada por e-mail. Quando for, já sai com os dados que você salvar aqui."}
      </p>

      <FormularioPedido pedido={pedido} catalogo={CATALOGO_2027} />
    </div>
  );
}
