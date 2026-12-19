import type { TableQuery } from './table-query';
// Platform-independent DTOs. No commercial IPC channels are exposed in delivery 3A.
export type TipoReferencia = 'MARCA' | 'CATEGORIA' | 'FORMA_PAGAMENTO';
export type TipoPessoaCadastro = 'CLIENTE' | 'FORNECEDOR';
export type CodigoErroCadastro =
  | 'VALIDATION'
  | 'NOT_FOUND'
  | 'CONFLICT'
  | 'INACTIVE_REFERENCE'
  | 'IDEMPOTENCY_CONFLICT';
export interface ComandoCadastro<T> {
  operacaoId: string;
  motivo: string;
  dados: T;
}
export interface EntradaReferencia {
  id?: number;
  nome: string;
  ativo?: boolean;
}
export interface Referencia {
  id: number;
  nome: string;
  ativo: boolean;
  criadoEm: string;
  atualizadoEm: string;
}
export interface EntradaPessoa extends EntradaReferencia {
  // Absent preserves an existing date (legacy command); null explicitly clears it.
  dataNascimento?: string | null;
  tipoPessoa?: 'PF' | 'PJ' | null;
  documento?: string | null;
  telefone?: string | null;
  email?: string | null;
  endereco?: string | null;
  observacoes?: string | null;
}
export interface Pessoa extends Referencia {
  // Absent only in cached operation replies persisted before schema 7.
  dataNascimento?: string | null;
  tipoPessoa: 'PF' | 'PJ' | null;
  documento: string | null;
  telefone: string | null;
  email: string | null;
  endereco: string | null;
  observacoes: string | null;
}
export interface EntradaProduto extends EntradaReferencia {
  sku: string;
  codigoBarras?: string | null;
  marcaId: number;
  categoriaId: number;
  unidadeComercial?: UnidadeComercial;
  descricao?: string | null;
  precoVendaCentavos: number;
  estoqueMinimo: number;
}
export interface Produto extends Referencia {
  saldoEstoque?: number;
  sku: string;
  codigoBarras: string | null;
  marcaId: number;
  categoriaId: number;
  // Absent only in the original cached response of a pre-schema-6 operation.
  unidadeComercial?: UnidadeComercial;
  descricao: string | null;
  precoVendaCentavos: number;
  estoqueMinimo: number;
}
export const UNIDADES_COMERCIAIS = ['UN', 'CX', 'PCT', 'KIT', 'PAR', 'FR'] as const;
export type UnidadeComercial = (typeof UNIDADES_COMERCIAIS)[number];
export interface ConsultaCadastro {
  // Products/stock only: exact lookup, without matching names, SKU or fragments.
  comEstoque?: boolean;
  codigoBarrasExato?: string;
  tabela?: TableQuery;
  busca?: string;
  ativo?: boolean;
  limite?: number;
  deslocamento?: number;
}
export interface HistoricoPreco {
  id: number;
  produtoId: number;
  precoAnteriorCentavos: number | null;
  precoNovoCentavos: number;
  motivo: string;
  registradoEm: string;
  operacaoId: string;
}
