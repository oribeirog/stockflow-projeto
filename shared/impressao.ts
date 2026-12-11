import type { Result } from './contracts';
export type EstrategiaPapel = 'PAPEL_PADRAO_DRIVER' | 'PAPEL_PERSONALIZADO';
export interface PapelDriver {
  larguraMm: number;
  alturaMm: number;
}
export interface PreferenciasImpressao {
  estrategiaPapel: EstrategiaPapel;
  dispositivo: string | null;
  larguraMm: 58 | 80;
  larguraUtilMm: number;
  margemEsquerdaMm: number;
  deslocamentoMm: number;
  exibirLogo: boolean;
  estabelecimento: string;
  mensagemFinal: string;
  aposConfirmacao: 'OFERECER' | 'AUTOMATICA' | 'NAO';
  altura: 'CONTEUDO' | 'FIXA';
  alturaFixaMm: number;
  dialogoWindows: boolean;
}
export const PADRAO_IMPRESSAO: Readonly<PreferenciasImpressao> = Object.freeze({
  estrategiaPapel: 'PAPEL_PADRAO_DRIVER',
  dispositivo: null,
  larguraMm: 58,
  larguraUtilMm: 42,
  margemEsquerdaMm: 1,
  deslocamentoMm: 0,
  exibirLogo: true,
  estabelecimento: '',
  mensagemFinal: 'Obrigado pela preferência!',
  aposConfirmacao: 'OFERECER',
  altura: 'CONTEUDO',
  alturaFixaMm: 150,
  dialogoWindows: true,
});
export interface ImpressoraInstalada {
  nome: string;
  nomeExibicao: string;
  descricao: string;
  status: number | null;
}
export type ModoTesteImpressao = 'A' | 'B' | 'C' | 'D';
export interface OpcoesEnvioImpressao {
  silent: boolean;
  deviceName?: string;
  color: boolean;
  printBackground: boolean;
  copies: number;
  landscape?: boolean;
  margins?: { marginType: 'none' };
  scaleFactor?: number;
  pagesPerSheet?: number;
  collate?: boolean;
  duplexMode?: 'simplex';
  header?: string;
  footer?: string;
}
export type OpcoesPapel =
  | { usePrinterDefaultPageSize: true; pageSize?: never }
  | { pageSize: { width: number; height: number }; usePrinterDefaultPageSize?: never };
export type OpcoesImpressao = OpcoesEnvioImpressao & OpcoesPapel;
export interface TextoTecnicoSeguro {
  texto: string;
  redigido: boolean;
}
export interface TentativaImpressao {
  id: string;
  modo: ModoTesteImpressao | 'COMPROVANTE' | 'TESTE' | 'ALINHAMENTO';
  estrategiaPapel: EstrategiaPapel;
  papelDriver?: PapelDriver;
  areaImpressao?: {
    bobinaMm: number;
    utilMm: number;
    margemEsquerdaMm: number;
    deslocamentoMm: number;
  };
  inicio: string;
  fim?: string;
  etapa: 'VALIDACAO' | 'CARREGAMENTO' | 'RENDERIZACAO' | 'ENVIO' | 'CALLBACK';
  opcoes: OpcoesImpressao | null;
  htmlCarregado: boolean;
  readyState: string | null;
  carregandoAntesDeImprimir: boolean | null;
  renderizacaoConcluida: boolean;
  printChamado: boolean;
  callback: { success: boolean; failureReason: TextoTecnicoSeguro } | null;
  excecao: TextoTecnicoSeguro | null;
  timeout: boolean;
  filaWindows: 'NAO_VERIFICADA';
  codigo?: string;
}
export interface PedidoTesteImpressao {
  requisicaoId: string;
  modo?: ModoTesteImpressao | 'ALINHAMENTO';
  preferencias?: PreferenciasImpressao;
  larguraMm?: 58 | 80;
  dispositivo?: string;
  comparouPadrao?: boolean;
}
export interface DiagnosticoImpressao {
  fase: 'INICIAL' | 'RENDERIZADO' | 'ACEITO' | 'CANCELADO' | 'FALHA' | 'INDETERMINADO';
  codigo: string;
  instante: string;
  larguraMm: number | null;
  areaUtilMm: number | null;
  alturaConteudoMm?: number;
  alturaPapelMm?: number;
  paginasEstimadas?: number;
  electron: string;
  plataforma: string;
  tentativa?: TentativaImpressao;
}
export interface EstadoImpressao {
  preferencias: PreferenciasImpressao;
  impressoras: ImpressoraInstalada[];
  aviso: string;
  avisoEstrategia: string;
  ocupado: boolean;
  diagnostico: DiagnosticoImpressao;
  tentativas: TentativaImpressao[];
}
export interface PedidoPrevia {
  vendaId: number;
  segundaVia: boolean;
}
export interface PreviaComprovante {
  larguraMm: 58 | 80;
  larguraUtilMm: number;
  estrategiaPapel: EstrategiaPapel;
  papelDriver: PapelDriver | null;
  token: string;
  imagens: Uint8Array[];
  texto: string;
  geradoEm: string;
  alturaConteudoMm: number;
  alturaPapelMm: number | null;
  paginasEstimadas: number | null;
}
export interface PedidoImpressao {
  token: string;
  requisicaoId: string;
}
export interface RetornoImpressao {
  situacao: 'ACEITO' | 'CANCELADO' | 'FALHA' | 'INDETERMINADO';
  mensagem: string;
  diagnostico: DiagnosticoImpressao;
}
export interface ImpressaoApi {
  estado(): Promise<Result<EstadoImpressao>>;
  configurar(input: PreferenciasImpressao): Promise<Result<PreferenciasImpressao>>;
  prever(input: PedidoPrevia): Promise<Result<PreviaComprovante>>;
  imprimir(input: PedidoImpressao): Promise<Result<RetornoImpressao>>;
  testar(input: PedidoTesteImpressao): Promise<Result<RetornoImpressao>>;
}
export const CANAIS_IMPRESSAO = {
  estado: 'impressao:estado',
  configurar: 'impressao:configurar',
  prever: 'impressao:prever',
  imprimir: 'impressao:imprimir',
  testar: 'impressao:testar',
} as const;
