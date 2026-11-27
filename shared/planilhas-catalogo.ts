import type { Result } from './contracts';
export const MODELO_CATALOGO = 'MNR-CATALOGO-V1';
export const COLUNAS_CATALOGO = [
  'Origem',
  'ID',
  'SKU',
  'CodigoBarras',
  'Nome',
  'Descricao',
  'Categoria',
  'Marca',
  'Unidade',
  'PrecoVenda',
  'EstoqueMinimo',
  'Status',
] as const;
export type FormatoCatalogo = 'xlsx' | 'csv';
export interface AlteracaoCatalogo {
  campo: string;
  anterior: string;
  novo: string;
}
export interface LinhaCatalogo {
  linha: number;
  sku: string;
  nome: string;
  acao: 'novo' | 'atualizar' | 'inalterado' | 'erro';
  alteracoes: AlteracaoCatalogo[];
  erros: string[];
}
export interface PreviaCatalogo {
  token: string;
  expiraEm: string;
  nomeArquivo: string;
  total: number;
  novos: number;
  atualizados: number;
  inalterados: number;
  erros: number;
  auxiliares: { categorias: string[]; marcas: string[] };
  linhas: LinhaCatalogo[];
}
export interface ResultadoLoteCatalogo {
  novos: number;
  atualizados: number;
  inalterados: number;
  categorias: number;
  marcas: number;
}
export interface ArquivoCatalogo {
  cancelado: boolean;
  nome?: string;
  registros?: number;
}
export interface PlanilhasCatalogoApi {
  modelo(): Promise<Result<ArquivoCatalogo>>;
  exportar(input: { formato: FormatoCatalogo }): Promise<Result<ArquivoCatalogo>>;
  selecionar(): Promise<Result<PreviaCatalogo | null>>;
  confirmar(input: {
    token: string;
    confirmarAuxiliares: boolean;
  }): Promise<Result<ResultadoLoteCatalogo>>;
  descartar(input: { token: string }): Promise<Result<null>>;
}
export const CANAIS_PLANILHAS_CATALOGO = {
  modelo: 'catalogo-planilha:modelo',
  exportar: 'catalogo-planilha:exportar',
  selecionar: 'catalogo-planilha:selecionar',
  confirmar: 'catalogo-planilha:confirmar',
  descartar: 'catalogo-planilha:descartar',
} as const;
