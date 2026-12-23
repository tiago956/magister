import type { Metadata } from "next";
import FormularioCadastro from "./formulario";

export const metadata: Metadata = {
  title: "Cadastro da equipe",
  robots: { index: false, follow: false },
};

/** Formulário externo (sem login) para quem vai entrar na equipe da Trinitas. */
export default function CadastroEquipePage() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-4 py-10 sm:py-14">
      <header className="flex flex-col gap-4">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/logo-trinitas.svg" alt="Trinitas Escola Cristã Clássica" width={176} height={61} className="h-auto w-44" />
        <h1 className="text-3xl">Cadastro da equipe</h1>
        <p className="leading-relaxed text-cinza-escuro">
          Seja bem-vindo(a) à Trinitas. Preencha seus dados e anexe os documentos pedidos para darmos andamento à sua contratação. Leva cerca
          de 10 minutos; tenha em mãos seus documentos, comprovante de residência e dados bancários.
        </p>
      </header>
      <FormularioCadastro />
    </main>
  );
}
