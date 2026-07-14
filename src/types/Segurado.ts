// ─── Segurado ────────────────────────────────────────────────────────────────

export type TipoPessoa = 'PF' | 'PJ'

export interface EnderecoSegurado {
  readonly logradouro: string
  readonly numero: string
  readonly complemento?: string
  readonly bairro: string
  readonly cidade: string
  readonly uf: string
  readonly cep: string
}

export interface ContatoSegurado {
  readonly tipo: 'email' | 'telefone' | 'celular'
  readonly valor: string
  readonly principal: boolean
}

export interface Segurado {
  readonly id: string
  readonly tipo: TipoPessoa
  /** CPF (PF) ou CNPJ (PJ) */
  readonly documento: string
  /** Nome completo (PF) ou Razão Social (PJ) */
  readonly nome: string
  /** Nome fantasia (somente PJ) */
  readonly nomeFantasia?: string
  readonly corretoraId: string
  readonly contatos: readonly ContatoSegurado[]
  readonly endereco: EnderecoSegurado
  readonly criadoEm: string        // ISO date
  readonly ativo: boolean
}
