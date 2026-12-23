import { anexosDo, NOME_FUNCAO, NOME_TIPO, type Cadastro } from "@/lib/cadastro";
import { anexosFaltando, type ArquivoAnexo } from "@/lib/cadastro-servidor";
import CamposCadastro from "./campos";
import EnviarAnexo from "./enviar-anexo";
import BotaoEnviar from "@/components/botao-enviar";

function quando(iso: string) {
  return new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo", day: "2-digit", month: "2-digit", year: "numeric" }).format(new Date(iso));
}

/** Ficha completa do cadastro: dados editáveis e documentos. Usada pela direção e em "Meus dados". */
export default function FichaCadastro({
  cadastro,
  arquivos,
  acao,
  voltar,
}: {
  cadastro: Cadastro;
  arquivos: ArquivoAnexo[];
  acao: (form: FormData) => void | Promise<void>;
  voltar: string;
}) {
  const faltando = anexosFaltando(cadastro, arquivos);
  const rotuloAnexo = new Map(anexosDo(cadastro.tipo).map((a) => [a.id, a.rotulo]));

  return (
    <div className="flex flex-col gap-8">
      <section className="flex flex-col gap-4 border border-borda bg-white p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-xl">Documentos</h2>
          <span className="text-[13px] text-cinza-medio">Os links abrem por 10 minutos.</span>
        </div>
        {faltando.length > 0 && (
          <p className="rounded-sm bg-alerta-suave px-4 py-3 text-sm text-alerta-texto">
            Falta enviar: {faltando.map((a) => a.rotulo).join(", ")}.
          </p>
        )}
        {arquivos.length ? (
          <ul className="flex flex-col">
            {arquivos.map((a) => (
              <li key={a.caminho} className="flex flex-wrap items-center gap-x-4 gap-y-1 border-b border-borda py-2.5 text-sm last:border-b-0">
                <span className="w-64 shrink-0 font-medium">{rotuloAnexo.get(a.categoria) ?? "Outros documentos"}</span>
                {a.url ? (
                  <a href={a.url} target="_blank" rel="noopener noreferrer" className="min-w-0 flex-1 truncate text-trinitas-profundo underline">
                    {a.nome}
                  </a>
                ) : (
                  <span className="min-w-0 flex-1 truncate">{a.nome}</span>
                )}
                {a.enviadoEm && <span className="text-xs text-cinza-medio">{quando(a.enviadoEm)}</span>}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-cinza-medio">Nenhum documento enviado.</p>
        )}
        <EnviarAnexo
          pasta={cadastro.pasta_anexos}
          categorias={anexosDo(cadastro.tipo).map((a) => ({ id: a.id, rotulo: a.rotulo }))}
        />
      </section>

      <form action={acao} className="flex flex-col gap-8 border border-borda bg-white p-6">
        <input type="hidden" name="id" value={cadastro.id} />
        <input type="hidden" name="voltar" value={voltar} />
        <div className="flex flex-col gap-1">
          <h2 className="text-xl">Dados cadastrais</h2>
          <span className="text-[13px] text-cinza-medio">
            {NOME_TIPO[cadastro.tipo]} · {NOME_FUNCAO[cadastro.funcao]} · enviado em {quando(cadastro.criado_em)}
            {cadastro.atualizado_em !== cadastro.criado_em && ` · atualizado em ${quando(cadastro.atualizado_em)}`}
          </span>
        </div>
        <CamposCadastro tipo={cadastro.tipo} valores={cadastro} />
        <BotaoEnviar className="self-start rounded-sm border-2 border-trinitas-profundo bg-trinitas-profundo px-5 py-2.5 text-sm font-medium text-white hover:border-trinitas-hover hover:bg-trinitas-hover">
          Salvar alterações
        </BotaoEnviar>
      </form>
    </div>
  );
}
