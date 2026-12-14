"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { IndicadorAoLado } from "@/components/link-status";

type Item = { href: string; nome: string; emBreve?: boolean; soGestao?: boolean; soPedidos?: boolean };

const ITENS: Item[] = [
  { href: "/", nome: "Painel" },
  { href: "/planos", nome: "Planos de aula" },
  { href: "/diario", nome: "Diário de classe" },
  { href: "/revisao", nome: "Revisão", soGestao: true },
  { href: "/calendario", nome: "Calendário" },
  { href: "/arquivos", nome: "Arquivos" },
  { href: "/onboarding", nome: "Onboarding" },
  { href: "/treinamentos", nome: "Treinamentos" },
  { href: "/atribuicoes", nome: "Atribuições", soGestao: true },
  { href: "/formacao", nome: "Formação da equipe", soGestao: true },
  { href: "/pedidos", nome: "Pedidos de materiais", soPedidos: true },
];

export default function Menu({ gestor, pedidos }: { gestor: boolean; pedidos: boolean }) {
  const caminho = usePathname();
  return (
    <nav aria-label="Menu principal" className="flex flex-col gap-0.5 text-sm">
      {ITENS.filter((i) => (i.soPedidos ? pedidos : gestor || !i.soGestao)).map((i) => {
        const ativo = i.href === "/" ? caminho === "/" : caminho.startsWith(i.href);
        return (
          <Link
            key={i.href}
            href={i.href}
            aria-current={ativo ? "page" : undefined}
            className={
              "flex items-center justify-between border-l-2 px-3 py-2.5 transition-colors " +
              (ativo
                ? "border-trinitas bg-cinza-claro font-semibold text-trinitas-profundo"
                : "border-transparent text-cinza-escuro hover:bg-cinza-claro hover:text-carvao")
            }
          >
            {i.nome}
            <span className="flex items-center gap-2">
              {i.emBreve && <span className="text-[11px] font-normal text-cinza-medio">em breve</span>}
              <IndicadorAoLado />
            </span>
          </Link>
        );
      })}
    </nav>
  );
}
