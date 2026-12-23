import { camposDo, valorDe, type Cadastro, type TipoContratacao } from "@/lib/cadastro";

const estiloCampo =
  "w-full rounded-sm border border-borda bg-white px-3 py-2.5 text-sm text-carvao focus:border-trinitas-profundo focus:outline-none disabled:bg-cinza-claro";

/** Campos do cadastro agrupados em seções; serve ao formulário externo e às telas internas. */
export default function CamposCadastro({
  tipo,
  valores,
  somenteLeitura = false,
}: {
  tipo: TipoContratacao;
  valores?: Pick<Cadastro, "nome" | "email" | "telefone" | "cpf" | "dados"> | null;
  somenteLeitura?: boolean;
}) {
  return (
    <>
      {camposDo(tipo).map((g) => (
        <fieldset key={g.titulo} disabled={somenteLeitura} className="flex flex-col gap-4 border-t border-borda pt-6">
          <legend className="pr-3 font-display text-lg font-bold text-carvao">{g.titulo}</legend>
          <div className="grid gap-4 sm:grid-cols-2">
            {g.campos.map((c) => {
              const v = valores ? valorDe(valores, c.id) : "";
              const comum = {
                id: `c-${c.id}`,
                name: c.id,
                required: c.obrigatorio,
                defaultValue: v,
                maxLength: c.max,
                className: estiloCampo,
              };
              return (
                <div key={c.id} className={"flex flex-col gap-1.5 " + (c.largo || c.tipo === "area" ? "sm:col-span-2" : "")}>
                  <label htmlFor={`c-${c.id}`} className="text-[13px] font-medium text-cinza-escuro">
                    {c.rotulo}
                    {c.obrigatorio && <span className="text-alerta-texto"> *</span>}
                  </label>
                  {c.tipo === "select" ? (
                    <select {...comum}>
                      <option value="">Escolha</option>
                      {c.opcoes!.map((o) => (
                        <option key={o} value={o}>
                          {o}
                        </option>
                      ))}
                    </select>
                  ) : c.tipo === "area" ? (
                    <textarea {...comum} rows={3} />
                  ) : (
                    <input
                      {...comum}
                      type={c.tipo === "data" ? "date" : c.tipo === "email" ? "email" : c.tipo === "tel" ? "tel" : "text"}
                      inputMode={c.id === "cpf" || c.id === "cep" ? "numeric" : undefined}
                      autoComplete="off"
                    />
                  )}
                  {c.dica && <span className="text-xs text-cinza-medio">{c.dica}</span>}
                </div>
              );
            })}
          </div>
        </fieldset>
      ))}
    </>
  );
}
