import ExcelJS from 'exceljs';
import * as yauzl from 'yauzl';
import { validarXmlPlanilha, XmlPlanilhaError } from './xml-limits';
import { crc32 } from 'node:zlib';
import { COLUNAS_CATALOGO, MODELO_CATALOGO } from '../../../shared/planilhas-catalogo';
import { UNIDADES_COMERCIAIS } from '../../../shared/catalogos';
export const LIMITES_PLANILHA = {
  bytes: 8 * 1024 ** 2,
  linhas: 5000,
  celula: 4000,
  expandido: 64 * 1024 ** 2,
  entradas: 256,
};
export class PlanilhaError extends Error {
  constructor(
    public readonly code: string,
    message: string,
  ) {
    super(message);
  }
}
export function falha(message: string): never {
  throw new PlanilhaError('PLANILHA_INVALIDA', message);
}
export type MatrizCatalogo = (string | number | null)[][];
export function validarMatriz(rows: MatrizCatalogo) {
  if (rows.length > LIMITES_PLANILHA.linhas) falha('A planilha excede 5000 linhas.');
  let chars = 0;
  for (const row of rows)
    for (const value of row)
      if (typeof value === 'string') {
        chars += value.length;
        if (value.length > 4000) falha('Célula excede 4000 caracteres.');
        if (chars > 8 * 1024 ** 2) falha('O texto total do lote excede 8 milhões de caracteres.');
      }
}
const CSV_SEGURO = MODELO_CATALOGO + '/CSV-TEXTO-V1';
export function moedaCentavos(value: string | number | null): number {
  const raw = String(value ?? '');
  if (!/^(0|[1-9]\d*)([.,]\d{1,2})?$/.test(raw))
    falha('Preço inválido. Use 189,90 ou 189.90, sem milhares.');
  const [whole, fraction = ''] = raw.split(/[.,]/);
  const n = BigInt(whole) * 100n + BigInt(fraction.padEnd(2, '0'));
  if (n > 9_000_000_000_000n) falha('Preço acima do limite permitido.');
  return Number(n);
}
export function decimalCentavos(n: number) {
  return `${Math.floor(n / 100)}.${String(n % 100).padStart(2, '0')}`;
}
function csvRows(input: string, delimiter: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [],
    field = '',
    quoted = false,
    closed = false;
  const push = () => {
    if (field.length > LIMITES_PLANILHA.celula + 1) falha('Célula muito extensa.');
    row.push(field);
    field = '';
    closed = false;
    if (row.length > 12) falha('Colunas excedentes.');
  };
  for (let i = 0; i < input.length; i++) {
    const c = input[i];
    if (quoted) {
      if (c === '"') {
        if (input[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          quoted = false;
          closed = true;
        }
      } else field += c;
    } else if (c === '"') {
      if (field || closed) falha('Aspas CSV inválidas.');
      quoted = true;
    } else if (c === delimiter) push();
    else if (c === '\r' || c === '\n') {
      if (c === '\r' && input[i + 1] === '\n') i++;
      push();
      rows.push(row);
      row = [];
      if (rows.length > LIMITES_PLANILHA.linhas + 2) falha('Limite de 5000 linhas excedido.');
    } else {
      if (closed) falha('Texto após fechamento de aspas.');
      field += c;
    }
    if (field.length > LIMITES_PLANILHA.celula + 1) falha('Célula muito extensa.');
  }
  if (quoted) falha('Aspas CSV não foram fechadas.');
  if (field || row.length || closed) {
    push();
    rows.push(row);
  }
  return rows;
}
export function lerCsv(bytes: Uint8Array): MatrizCatalogo {
  if (bytes.length > LIMITES_PLANILHA.bytes) falha('Arquivo excede 8 MiB.');
  let input: string;
  try {
    input = new TextDecoder('utf-8', { fatal: true }).decode(bytes).replace(/^\uFEFF/, '');
  } catch {
    falha('CSV deve estar em UTF-8.');
  }
  const matches: string[][][] = [];
  for (const sep of [';', ','])
    try {
      const rows = csvRows(input!, sep);
      if (rows[1]?.join('|') === COLUNAS_CATALOGO.join('|')) matches.push(rows);
    } catch {
      /* Other separator may be valid. */
    }
  if (matches.length !== 1)
    falha('Cabeçalhos ou separador CSV inválidos/ambíguos. Use o modelo oficial.');
  const rows = matches[0],
    marker = rows[0];
  if (marker.length !== 1 || ![MODELO_CATALOGO, CSV_SEGURO].includes(marker[0]))
    falha('Versão de catálogo não reconhecida.');
  const secure = marker[0] === CSV_SEGURO;
  const result = rows.slice(2).map((r) => {
    if (r.every((v) => v === '')) return [];
    if (r.length !== 12) falha('Cada linha CSV deve possuir 12 colunas.');
    return r.map((v) => (secure && v.startsWith("'") ? v.slice(1) : v));
  });
  validarMatriz(result);
  return result;
}
export function gerarCsv(rows: MatrizCatalogo): Uint8Array {
  validarMatriz(rows);
  const quote = (s: string) => '"' + s.replaceAll('"', '""') + '"';
  const lines = [
    quote(CSV_SEGURO),
    COLUNAS_CATALOGO.map(quote).join(';'),
    ...rows.map((r) => r.map((v) => quote("'" + String(v ?? ''))).join(';')),
  ];
  return Buffer.from('\uFEFF' + lines.join('\r\n') + '\r\n', 'utf8');
}
export async function verificarZip(bytes: Uint8Array) {
  if (bytes.length > LIMITES_PLANILHA.bytes) falha('Arquivo excede 8 MiB.');
  if (Buffer.from(bytes).subarray(0, 4).toString('hex') !== '504b0304')
    falha('Assinatura XLSX inválida.');
  await new Promise<void>((resolve, reject) => {
    yauzl.fromBuffer(
      Buffer.from(bytes),
      { lazyEntries: true, validateEntrySizes: true },
      (error, zip) => {
        if (error || !zip)
          return reject(new PlanilhaError('PLANILHA_INVALIDA', 'XLSX corrompido ou inválido.'));
        const seen = new Set<string>();
        const xmlBudget = { elements: 0, cells: 0 };
        let declared = 0,
          actual = 0,
          settled = false;
        const stop = (e: unknown) => {
          if (settled) return;
          settled = true;
          zip.close();
          reject(e);
        };
        zip.on('error', () =>
          stop(new PlanilhaError('PLANILHA_INVALIDA', 'Estrutura ZIP inválida.')),
        );
        zip.on('end', () => {
          if (!settled) {
            settled = true;
            resolve();
          }
        });
        zip.on('entry', (entry: yauzl.Entry) => {
          const name = entry.fileName;
          try {
            if (
              seen.has(name.toLowerCase()) ||
              ++declared > LIMITES_PLANILHA.entradas ||
              /[\\:]|(^|\/)\.\.?(\/|$)|^\//.test(name) ||
              !/^[A-Za-z0-9_.\-[\] /]+$/.test(name) ||
              (!name.endsWith('/') && !/\.(xml|rels)$/i.test(name)) ||
              /vba|externalLinks|connections|embeddings|activeX|macrosheets/i.test(name) ||
              /^xl\/(?:drawings|charts|media)\//i.test(name) ||
              entry.generalPurposeBitFlag & 1 ||
              ![0, 8].includes(entry.compressionMethod) ||
              ((entry.externalFileAttributes >>> 16) & 0xf000) === 0xa000
            )
              falha('XLSX contém componentes não permitidos.');
            seen.add(name.toLowerCase());
            if (entry.uncompressedSize > LIMITES_PLANILHA.expandido)
              falha('XLSX expandido excede o limite.');
            zip.openReadStream(entry, (e, stream) => {
              if (e || !stream)
                return stop(new PlanilhaError('PLANILHA_INVALIDA', 'Não foi possível ler o XLSX.'));
              let size = 0,
                crc = 0;
              const chunks: Buffer[] = [];
              stream.on('data', (b: Buffer) => {
                size += b.length;
                actual += b.length;
                crc = crc32(b, crc);
                if (size > entry.uncompressedSize || actual > LIMITES_PLANILHA.expandido) {
                  stream.destroy();
                  stop(new PlanilhaError('LIMITE', 'XLSX excede 64 MiB expandidos.'));
                } else chunks.push(b);
              });
              stream.on('error', () =>
                stop(new PlanilhaError('PLANILHA_INVALIDA', 'Componente XLSX inválido.')),
              );
              stream.on('end', () => {
                try {
                  if (settled) return;
                  if (size !== entry.uncompressedSize || crc !== entry.crc32)
                    falha('Componente XLSX truncado ou adulterado.');
                  const xml = new TextDecoder('utf-8', { fatal: true }).decode(
                    Buffer.concat(chunks),
                  );
                  if (xml.includes('\0') || /encoding\s*=\s*["'](?!utf-8|utf8|us-ascii)/i.test(xml))
                    falha('XML deve usar UTF-8 sem conteúdo binário.');
                  if (!name.endsWith('/')) {
                    try {
                      validarXmlPlanilha(xml, name, xmlBudget);
                    } catch (error) {
                      falha(
                        error instanceof XmlPlanilhaError
                          ? error.message
                          : 'XML ou intervalos XLSX inválidos ou acima dos limites de processamento.',
                      );
                    }
                  }
                  if (
                    /<!DOCTYPE|<!ENTITY|<(?:\w+:)?f(?:\s|>)|<hyperlink\b|<externalReference\b|TargetMode\s*=\s*["']External/i.test(
                      xml,
                    )
                  )
                    falha('Fórmulas, links externos e conteúdo ativo não são permitidos.');
                  if (
                    name === '[Content_Types].xml' &&
                    /macroEnabled|vbaProject|sheet\.binary/i.test(xml)
                  )
                    falha('Pastas de trabalho com macros ou conteúdo binário não são permitidas.');
                  if (/xl\/worksheets\//.test(name)) {
                    for (const match of xml.matchAll(/<(?:\w+:)?row\b[^>]*\br="(\d+)"/g))
                      if (Number(match[1]) > LIMITES_PLANILHA.linhas + 2)
                        falha('Linhas XLSX excedem o limite de importação.');
                    for (const match of xml.matchAll(/<(?:\w+:)?col\b[^>]*\bmax="(\d+)"/g))
                      if (Number(match[1]) > 64)
                        falha('Colunas XLSX excedem o limite de importação.');
                    for (const m of xml.matchAll(/\b(?:r|ref|sqref)="([^"]*)"/g))
                      for (const c of m[1].matchAll(/([A-Z]+)(\d+)/g)) {
                        const col = [...c[1]].reduce((n, x) => n * 26 + x.charCodeAt(0) - 64, 0);
                        if (col > 64 || Number(c[2]) > LIMITES_PLANILHA.linhas + 2)
                          falha('Dimensões XLSX excedem o limite de importação.');
                      }
                  }
                  zip.readEntry();
                } catch (err) {
                  stop(err);
                }
              });
            });
          } catch (e) {
            stop(e);
          }
        });
        zip.readEntry();
      },
    );
  });
}
export async function lerXlsx(bytes: Uint8Array): Promise<MatrizCatalogo> {
  await verificarZip(bytes);
  const book = new ExcelJS.Workbook();
  await book.xlsx.load(Buffer.from(bytes) as unknown as Parameters<typeof book.xlsx.load>[0]);
  if (book.worksheets.length > 8) falha('Abas em excesso.');
  const sheet = book.getWorksheet('Produtos');
  if (!sheet || sheet.getCell('A1').value !== MODELO_CATALOGO)
    falha('Aba Produtos ou versão oficial ausente.');
  if (sheet.columnCount > 12) falha('Colunas adicionais não são aceitas.');
  for (let i = 0; i < 12; i++)
    if (sheet.getRow(2).getCell(i + 1).value !== COLUNAS_CATALOGO[i])
      falha('Cabeçalhos diferentes do modelo oficial.');
  const result: MatrizCatalogo = [];
  for (let r = 3; r <= sheet.rowCount; r++) {
    const row: (string | number | null)[] = [];
    for (let c = 1; c <= 12; c++) {
      const v = sheet.getRow(r).getCell(c).value;
      if (v !== null && typeof v !== 'string' && typeof v !== 'number')
        falha(`Linha ${r}: use somente texto ou números simples.`);
      if (typeof v === 'string' && v.length > LIMITES_PLANILHA.celula)
        falha(`Linha ${r}: texto muito extenso.`);
      if (typeof v === 'number' && !Number.isFinite(v)) falha(`Linha ${r}: número inválido.`);
      row.push(v as string | number | null);
    }
    if (row.some((v) => v !== null && v !== '')) result.push(row);
    else result.push([]); // Preserve physical line numbers across empty rows.
  }
  validarMatriz(result);
  return result;
}
export async function gerarXlsx(
  rows: MatrizCatalogo,
  aux: { categorias: string[]; marcas: string[] },
): Promise<Uint8Array> {
  validarMatriz(rows);
  const book = new ExcelJS.Workbook();
  book.creator = 'MENARSS';
  const sheet = book.addWorksheet('Produtos', { views: [{ state: 'frozen', ySplit: 2 }] });
  sheet.columns = COLUNAS_CATALOGO.map((_, i) => ({
    width: [40, 12, 24, 28, 36, 55, 26, 26, 16, 18, 18, 18][i],
    style: { numFmt: i === 9 ? '0.00' : i === 10 ? '0' : '@' },
  }));
  sheet.addRow([MODELO_CATALOGO]);
  sheet.addRow([...COLUNAS_CATALOGO]);
  for (const values of rows) {
    const stored = [...values];
    stored[9] = Number(decimalCentavos(moedaCentavos(values[9])));
    const row = sheet.addRow(stored);
    row.eachCell((cell, c) => {
      cell.numFmt = c === 10 ? '0.00' : c === 11 ? '0' : '@';
      cell.alignment = { vertical: 'top', wrapText: true };
    });
  }
  sheet.autoFilter = {
    from: 'A2',
    to: `L${rows.length ? rows.length + 2 : LIMITES_PLANILHA.linhas + 2}`,
  };
  for (const n of [1, 2]) {
    const r = sheet.getRow(n);
    r.height = 30;
    r.font = { name: 'Calibri', bold: true, color: { argb: 'FFFFFFFF' } };
    r.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0961DC' } };
  }
  for (const c of [3, 5, 7, 8, 9, 10, 11, 12])
    sheet.getRow(2).getCell(c).font = { bold: true, color: { argb: 'FFFFFF00' } };
  // ExcelJS 4.4 exposes range validation at runtime but omits it from its typings.
  // One rule per range also avoids overlapping ranges from its per-cell optimiser.
  const validations = (
    sheet as ExcelJS.Worksheet & {
      dataValidations: { add(range: string, rule: ExcelJS.DataValidation): void };
    }
  ).dataValidations;
  for (let r = 3; r <= LIMITES_PLANILHA.linhas + 2; r++)
    for (const c of [1, 2, 3, 4]) sheet.getRow(r).getCell(c).numFmt = '@';
  for (const [column, names, rangeName, label] of [
    ['G', aux.categorias, 'MNR_Categorias', 'categoria'],
    ['H', aux.marcas, 'MNR_Marcas', 'marca'],
  ] as const)
    if (names.length)
      validations.add(`${column}3:${column}${LIMITES_PLANILHA.linhas + 2}`, {
        type: 'list',
        allowBlank: true,
        formulae: [rangeName],
        showErrorMessage: false,
        errorStyle: 'warning',
        showInputMessage: true,
        promptTitle: 'Classificação do produto',
        prompt: `Escolha uma ${label} ou digite um nome novo. A criação será revisada na importação.`,
      });
  validations.add(`I3:I${LIMITES_PLANILHA.linhas + 2}`, {
    type: 'list',
    allowBlank: false,
    formulae: ['MNR_Unidades'],
    showErrorMessage: true,
    error: 'Selecione uma unidade permitida.',
  });
  validations.add(`L3:L${LIMITES_PLANILHA.linhas + 2}`, {
    type: 'list',
    allowBlank: false,
    formulae: ['MNR_Status'],
    showErrorMessage: true,
    error: 'Use ATIVO ou INATIVO.',
  });
  const instructions = book.addWorksheet('Instruções');
  instructions.getColumn(1).width = 115;
  const lines = [
    'MENARSS — Modelo de catálogo V1',
    'Preencha somente a aba Produtos, a partir da linha 3. Cabeçalhos amarelos são obrigatórios.',
    'Origem e ID: preserve ao editar uma exportação. Para cadastro por SKU deixe ambos vazios. Nunca altere SKU ou unidade de produto existente.',
    'SKU e CodigoBarras são texto. Preserve zeros iniciais. Código de barras é opcional e único inclusive em produtos inativos.',
    'PrecoVenda: número com até duas casas ou texto 189,90 / 189.90. Não use milhares, moeda, negativos ou notação científica.',
    'Categoria e Marca são obrigatórias. As listas sugerem cadastros ativos na geração; você também pode digitar nomes novos. Novas classificações exigem confirmação na importação. Inativas só podem ser mantidas no produto que já as usa.',
    'Unidade é informativa, sem conversão: 10 CX significa dez caixas. EstoqueMinimo é inteiro, não é saldo de estoque.',
    'Status: ATIVO ou INATIVO. Descricao e CodigoBarras vazios removem os valores opcionais na atualização.',
    'Nenhuma planilha altera estoque, custo, fotografias ou documentos. Uma prévia sem erros e confirmação são obrigatórias. Corrija linhas bloqueantes e selecione novamente o arquivo.',
    'Limites: 5000 linhas, 8 MiB por arquivo, 4000 caracteres por célula. Não inclua fórmulas, macros ou links.',
    'CSV: UTF-8, marcador MNR-CATALOGO-V1 na primeira linha, mesmos cabeçalhos na segunda, separador ; ou ,. Preços sem milhares. CSV exportado usa /CSV-TEXTO-V1 e um apóstrofo de proteção reversível em cada campo; não remova o marcador.',
    'EXEMPLOS APENAS NESTA ABA — não são importados automaticamente:',
    'SKU: 000-ACESS-1 | Nome: Carteira Azul | Categoria: Acessórios | Marca: Marca da loja | Unidade: UN | PrecoVenda: 89,90 | EstoqueMinimo: 2 | Status: ATIVO',
    'SKU: KIT-02 | CodigoBarras: 0001234567890 | Nome: Kit Presente | Categoria: Presentes | Marca: Marca da loja | Unidade: KIT | PrecoVenda: 120,00 | EstoqueMinimo: 0 | Status: ATIVO',
  ];
  for (const line of lines) {
    const r = instructions.addRow([line]);
    r.alignment = { wrapText: true, vertical: 'top' };
    r.height = Math.max(30, Math.ceil(line.length / 100) * 18);
  }
  const allowed = book.addWorksheet('Valores permitidos');
  allowed.columns = [{ width: 20 }, { width: 45 }, { width: 45 }, { width: 20 }];
  allowed.addRow(['Unidade', 'Categorias ativas', 'Marcas ativas', 'Status']);
  for (let i = 0; i < Math.max(6, aux.categorias.length, aux.marcas.length); i++)
    allowed.addRow([
      UNIDADES_COMERCIAIS[i] ?? '',
      aux.categorias[i] ?? '',
      aux.marcas[i] ?? '',
      ['ATIVO', 'INATIVO'][i] ?? '',
    ]);
  for (const [name, column, length] of [
    ['MNR_Unidades', 'A', UNIDADES_COMERCIAIS.length],
    ['MNR_Categorias', 'B', aux.categorias.length],
    ['MNR_Marcas', 'C', aux.marcas.length],
    ['MNR_Status', 'D', 2],
  ] as const)
    if (length)
      book.definedNames.add(`'Valores permitidos'!$${column}$2:$${column}$${length + 1}`, name);
  for (const s of [instructions, allowed]) {
    s.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
    s.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0961DC' } };
    s.views = [{ state: 'frozen', ySplit: 1 }];
  }
  return new Uint8Array(await book.xlsx.writeBuffer());
}
