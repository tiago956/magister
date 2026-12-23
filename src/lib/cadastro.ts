/**
 * Cadastro de quem entra na equipe (CLT ou PJ).
 * Os campos ficam definidos aqui e servem ao formulário externo, à central da direção e a "Meus dados".
 */

export type TipoContratacao = "clt" | "pj";
export type FuncaoCadastro = "professor" | "coordenacao" | "secretaria" | "equipe" | "outra";

export const NOME_TIPO: Record<TipoContratacao, string> = { clt: "Contratação CLT", pj: "Contratação PJ" };

export const NOME_FUNCAO: Record<FuncaoCadastro, string> = {
  professor: "Professor(a)",
  coordenacao: "Coordenação",
  secretaria: "Secretaria",
  equipe: "Equipe de gestão (marketing, zeladoria, recepção)",
  outra: "Outra",
};

/** Colunas próprias da tabela; o resto vai em "dados". */
export const COLUNAS = ["nome", "email", "telefone", "cpf"] as const;
export type Coluna = (typeof COLUNAS)[number];

export type Campo = {
  id: string;
  rotulo: string;
  tipo?: "texto" | "data" | "email" | "tel" | "select" | "area";
  opcoes?: string[];
  obrigatorio?: boolean;
  para?: TipoContratacao;
  dica?: string;
  largo?: boolean;
  max?: number;
};

export type Grupo = { titulo: string; para?: TipoContratacao; campos: Campo[] };

const UFS = "AC AL AP AM BA CE DF ES GO MA MT MS MG PA PB PR PE PI RJ RN RS RO RR SC SP SE TO".split(" ");

export const GRUPOS: Grupo[] = [
  {
    titulo: "Dados pessoais",
    campos: [
      { id: "nome", rotulo: "Nome completo", obrigatorio: true, largo: true, max: 160 },
      { id: "nome_social", rotulo: "Como prefere ser chamado(a)", max: 80 },
      { id: "nascimento", rotulo: "Data de nascimento", tipo: "data", obrigatorio: true },
      { id: "cpf", rotulo: "CPF", obrigatorio: true, dica: "Só números ou no formato 000.000.000-00." },
      { id: "rg", rotulo: "RG", obrigatorio: true, max: 30 },
      { id: "rg_orgao", rotulo: "Órgão emissor e UF do RG", dica: "Exemplo: SSP/SP.", max: 30 },
      { id: "estado_civil", rotulo: "Estado civil", tipo: "select", opcoes: ["Solteiro(a)", "Casado(a)", "União estável", "Divorciado(a)", "Viúvo(a)"], obrigatorio: true },
      { id: "nacionalidade", rotulo: "Nacionalidade", max: 60 },
      { id: "naturalidade", rotulo: "Naturalidade (cidade e UF)", max: 80 },
      { id: "mae", rotulo: "Nome da mãe", largo: true, max: 160 },
      { id: "pai", rotulo: "Nome do pai", largo: true, max: 160 },
    ],
  },
  {
    titulo: "Contato",
    campos: [
      { id: "email", rotulo: "E-mail pessoal", tipo: "email", obrigatorio: true, max: 160 },
      { id: "telefone", rotulo: "Celular / WhatsApp", tipo: "tel", obrigatorio: true, max: 30 },
      { id: "emergencia_nome", rotulo: "Contato de emergência: nome", obrigatorio: true, max: 120 },
      { id: "emergencia_parentesco", rotulo: "Parentesco", max: 40 },
      { id: "emergencia_telefone", rotulo: "Telefone do contato de emergência", tipo: "tel", obrigatorio: true, max: 30 },
    ],
  },
  {
    titulo: "Endereço",
    campos: [
      { id: "cep", rotulo: "CEP", obrigatorio: true, max: 10 },
      { id: "logradouro", rotulo: "Rua / avenida", obrigatorio: true, largo: true, max: 160 },
      { id: "numero", rotulo: "Número", obrigatorio: true, max: 15 },
      { id: "complemento", rotulo: "Complemento", max: 60 },
      { id: "bairro", rotulo: "Bairro", obrigatorio: true, max: 80 },
      { id: "cidade", rotulo: "Cidade", obrigatorio: true, max: 80 },
      { id: "uf", rotulo: "UF", tipo: "select", opcoes: UFS, obrigatorio: true },
    ],
  },
  {
    titulo: "Formação e experiência",
    campos: [
      {
        id: "escolaridade",
        rotulo: "Escolaridade",
        tipo: "select",
        opcoes: ["Ensino fundamental", "Ensino médio", "Técnico", "Superior incompleto", "Superior completo", "Pós-graduação", "Mestrado", "Doutorado"],
        obrigatorio: true,
      },
      { id: "formacao", rotulo: "Curso(s) e instituição", tipo: "area", largo: true, dica: "Exemplo: Licenciatura em Letras, Unitau, 2015.", max: 600 },
      { id: "experiencia", rotulo: "Experiência anterior (resumo)", tipo: "area", largo: true, max: 1200 },
    ],
  },
  {
    titulo: "Dados da contratação CLT",
    para: "clt",
    campos: [
      { id: "pis", rotulo: "PIS / PASEP / NIT", obrigatorio: true, max: 20 },
      { id: "ctps", rotulo: "Carteira de trabalho (número e série, ou digital)", max: 40 },
      { id: "titulo_eleitor", rotulo: "Título de eleitor", max: 20 },
      { id: "reservista", rotulo: "Certificado de reservista (se houver)", max: 30 },
      { id: "vale_transporte", rotulo: "Precisa de vale-transporte?", tipo: "select", opcoes: ["Sim", "Não"], obrigatorio: true },
      {
        id: "dependentes",
        rotulo: "Dependentes",
        tipo: "area",
        largo: true,
        dica: "Para cada um: nome, parentesco, data de nascimento e CPF. Deixe em branco se não houver.",
        max: 1500,
      },
    ],
  },
  {
    titulo: "Dados da empresa (PJ)",
    para: "pj",
    campos: [
      { id: "cnpj", rotulo: "CNPJ", obrigatorio: true, max: 20 },
      { id: "razao_social", rotulo: "Razão social", obrigatorio: true, largo: true, max: 160 },
      { id: "nome_fantasia", rotulo: "Nome fantasia", max: 160 },
      { id: "regime", rotulo: "Regime tributário", tipo: "select", opcoes: ["MEI", "Simples Nacional", "Lucro presumido", "Outro"], obrigatorio: true },
      { id: "endereco_empresa", rotulo: "Endereço da empresa (se diferente do pessoal)", tipo: "area", largo: true, max: 300 },
    ],
  },
  {
    titulo: "Dados bancários",
    campos: [
      { id: "banco", rotulo: "Banco", obrigatorio: true, max: 60 },
      { id: "agencia", rotulo: "Agência", obrigatorio: true, max: 10 },
      { id: "conta", rotulo: "Conta com dígito", obrigatorio: true, max: 20 },
      { id: "tipo_conta", rotulo: "Tipo de conta", tipo: "select", opcoes: ["Corrente", "Poupança", "Salário"], obrigatorio: true },
      { id: "pix", rotulo: "Chave PIX", max: 80 },
      { id: "titular", rotulo: "Titular da conta", dica: "Na PJ, a conta deve estar no nome da empresa.", max: 160 },
    ],
  },
];

export type Anexo = { id: string; rotulo: string; obrigatorio: (tipo: TipoContratacao, funcao: FuncaoCadastro) => boolean; para?: TipoContratacao };

export const ANEXOS: Anexo[] = [
  { id: "documento", rotulo: "Documento com foto (RG ou CNH)", obrigatorio: () => true },
  { id: "antecedentes", rotulo: "Atestado de antecedentes criminais", obrigatorio: () => true },
  { id: "formacao", rotulo: "Certificado ou diploma da formação", obrigatorio: (_t, f) => f === "professor" },
  { id: "residencia", rotulo: "Comprovante de residência", obrigatorio: () => false },
  { id: "ctps", rotulo: "Carteira de trabalho digital (CTPS)", obrigatorio: () => false, para: "clt" },
  { id: "cnpj", rotulo: "Cartão CNPJ", obrigatorio: (t) => t === "pj", para: "pj" },
  { id: "outros", rotulo: "Outros documentos", obrigatorio: () => false },
];

export const TIPOS_ARQUIVO = "application/pdf,image/jpeg,image/png,image/webp,image/heic,image/heif";
export const TAMANHO_MAX = 10 * 1024 * 1024;
export const BUCKET = "cadastros-equipe";

export function camposDo(tipo: TipoContratacao) {
  return GRUPOS.filter((g) => !g.para || g.para === tipo);
}

export function anexosDo(tipo: TipoContratacao) {
  return ANEXOS.filter((a) => !a.para || a.para === tipo);
}

/** Categoria do anexo a partir do nome guardado: "<pasta>/<categoria>--<carimbo>--<arquivo>". */
export function categoriaDoArquivo(nome: string) {
  const base = nome.split("/").pop() ?? "";
  return base.includes("--") ? base.split("--")[0] : "outros";
}

export function nomeOriginal(nome: string) {
  const base = nome.split("/").pop() ?? "";
  const partes = base.split("--");
  return partes.length >= 3 ? partes.slice(2).join("--") : base;
}

export function caminhoDoArquivo(pasta: string, categoria: string, arquivo: string) {
  const limpo =
    arquivo
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-zA-Z0-9._-]+/g, "_")
      .slice(-80) || "arquivo";
  return `${pasta}/${categoria}--${Date.now()}--${limpo}`;
}

export function cpfValido(cpf: string) {
  const d = cpf.replace(/\D/g, "");
  if (d.length !== 11 || /^(\d)\1+$/.test(d)) return false;
  const dig = (n: number) => {
    let s = 0;
    for (let i = 0; i < n; i++) s += Number(d[i]) * (n + 1 - i);
    const r = (s * 10) % 11;
    return r === 10 ? 0 : r;
  };
  return dig(9) === Number(d[9]) && dig(10) === Number(d[10]);
}

export function formatarCpf(cpf: string) {
  const d = cpf.replace(/\D/g, "");
  return d.length === 11 ? `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6, 9)}-${d.slice(9)}` : cpf;
}

/** Lê o formulário e separa colunas e "dados", validando obrigatórios. */
export function lerFormulario(form: FormData, tipo: TipoContratacao) {
  const colunas: Record<Coluna, string> = { nome: "", email: "", telefone: "", cpf: "" };
  const dados: Record<string, string> = {};
  const faltando: string[] = [];
  for (const g of camposDo(tipo)) {
    for (const c of g.campos) {
      const v = String(form.get(c.id) ?? "").trim().slice(0, c.max ?? 200);
      if (c.obrigatorio && !v) faltando.push(c.rotulo);
      if ((COLUNAS as readonly string[]).includes(c.id)) colunas[c.id as Coluna] = v;
      else if (v) dados[c.id] = v;
    }
  }
  return { colunas, dados, faltando };
}

export type Cadastro = {
  id: string;
  tipo: TipoContratacao;
  funcao: FuncaoCadastro;
  nome: string;
  email: string;
  telefone: string;
  cpf: string;
  dados: Record<string, string>;
  pasta_anexos: string;
  perfil_id: string | null;
  vinculado_em: string | null;
  arquivado: boolean;
  criado_em: string;
  atualizado_em: string;
};

export const CAMPOS_CADASTRO =
  "id, tipo, funcao, nome, email, telefone, cpf, dados, pasta_anexos, perfil_id, vinculado_em, arquivado, criado_em, atualizado_em";

export function valorDe(c: Pick<Cadastro, Coluna | "dados">, id: string) {
  if ((COLUNAS as readonly string[]).includes(id)) {
    const v = c[id as Coluna];
    return id === "cpf" ? formatarCpf(v) : v;
  }
  return c.dados?.[id] ?? "";
}
