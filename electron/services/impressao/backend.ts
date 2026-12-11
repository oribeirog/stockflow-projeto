import type {
  ImpressoraInstalada,
  PreferenciasImpressao,
  ModoTesteImpressao,
  TentativaImpressao,
  PapelDriver,
} from '../../../shared/impressao';
export interface RenderedPrint {
  heightMm: number;
  overflow: boolean;
  images: Uint8Array[];
  print(
    p: PreferenciasImpressao,
    heightMm: number,
    mode?: ModoTesteImpressao,
  ): Promise<{ success: boolean; reason: string }>;
  dispose(): Promise<void>;
}
export interface PrintBackend {
  electron: string;
  platform: string;
  printers(): Promise<ImpressoraInstalada[]>;
  paper(device: string): Promise<PapelDriver | null>;
  render(html: string, images: boolean, trace?: TentativaImpressao): Promise<RenderedPrint>;
}
