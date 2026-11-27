import type Database from 'better-sqlite3';
import { createHash } from 'node:crypto';
import { createCatalogService, normalizeProduct, normalizeReference } from '../catalogos';
import { canonical, nameKey, text, integer, identifier } from '../catalog-validation';
import {
  decimalCentavos,
  moedaCentavos,
  falha,
  PlanilhaError,
  LIMITES_PLANILHA,
  type MatrizCatalogo,
} from './formato';
import type { Produto, EntradaProduto, Referencia } from '../../../shared/catalogos';
import type { LinhaCatalogo, ResultadoLoteCatalogo } from '../../../shared/planilhas-catalogo';
const digest = (v: unknown) => createHash('sha256').update(canonical(v)).digest('hex');
export interface PlanoLinha {
  linha: number;
  dados: EntradaProduto;
  categoria: string;
  marca: string;
  acao: LinhaCatalogo['acao'];
}
export interface PlanoCatalogo {
  revisao: string;
  hash: string;
  linhas: LinhaCatalogo[];
  comandos: PlanoLinha[];
  auxiliares: { categorias: string[]; marcas: string[] };
}
const compareFields = [
  'sku',
  'codigoBarras',
  'nome',
  'descricao',
  'categoriaId',
  'marcaId',
  'unidadeComercial',
  'precoVendaCentavos',
  'estoqueMinimo',
  'ativo',
] as const;
const labels: Record<string, string> = {
  sku: 'SKU',
  unidadeComercial: 'Unidade comercial',
  codigoBarras: 'Código de barras',
  nome: 'Nome',
  descricao: 'Descrição',
  categoriaId: 'Categoria',
  marcaId: 'Marca',
  precoVendaCentavos: 'Preço de venda',
  estoqueMinimo: 'Estoque mínimo',
  ativo: 'Status',
};
export function createPlanilhasDomain(db: Database.Database, version: string) {
  const cat = createCatalogService(db, version);
  function catalog() {
    const products: Produto[] = [],
      categorias: Referencia[] = [],
      marcas: Referencia[] = [];
    for (let p = 0; ; p += 200) {
      const rows = cat.listProducts({ limite: 200, deslocamento: p });
      products.push(...rows);
      if (products.length > 5000)
        falha('O catálogo excede 5000 produtos por arquivo. Nenhum catálogo foi truncado.');
      if (rows.length < 200) break;
    }
    for (const [kind, target] of [
      ['CATEGORIA', categorias],
      ['MARCA', marcas],
    ] as const)
      for (let p = 0; ; p += 200) {
        const rows = cat.listReferences(kind, { limite: 200, deslocamento: p });
        target.push(...rows);
        if (target.length > 5000) falha('Classificações excedem o limite do arquivo.');
        if (rows.length < 200) break;
      }
    const identity = (
      db.prepare('SELECT identificador FROM metadados_banco WHERE id=1').get() as {
        identificador: string;
      }
    ).identificador;
    const revisao = digest({
      identity,
      products: db.prepare('SELECT * FROM produtos ORDER BY id').all(),
      categorias,
      marcas,
    });
    return { products, categorias, marcas, identity, revisao };
  }
  function references(c: ReturnType<typeof catalog>) {
    return {
      categorias: new Map(c.categorias.map((r) => [nameKey(r.nome), r])),
      marcas: new Map(c.marcas.map((r) => [nameKey(r.nome), r])),
      categoriasId: new Map(c.categorias.map((r) => [r.id, r])),
      marcasId: new Map(c.marcas.map((r) => [r.id, r])),
    };
  }
  function preview(rows: MatrizCatalogo): PlanoCatalogo {
    if (rows.length > LIMITES_PLANILHA.linhas) falha('A planilha excede 5000 linhas.');
    return db
      .transaction(() => {
        const c = catalog(),
          refs = references(c),
          bySku = new Map(c.products.map((p) => [p.sku, p])),
          byId = new Map(c.products.map((p) => [p.id, p]));
        const barcodes = new Map(
          c.products.filter((p) => p.codigoBarras).map((p) => [p.codigoBarras!, p.id]),
        );
        const linhaDtos: LinhaCatalogo[] = [],
          comandos: PlanoLinha[] = [],
          aux = { categorias: new Map<string, string>(), marcas: new Map<string, string>() };
        const skus = new Map<string, LinhaCatalogo>(),
          bars = new Map<string, LinhaCatalogo>();
        for (let index = 0; index < rows.length; index++) {
          const r = rows[index];
          if (!r.length || r.every((v) => v === null || v === '')) continue;
          const linha: LinhaCatalogo = {
            linha: index + 3,
            sku: typeof r[2] === 'string' ? r[2] : '',
            nome: typeof r[4] === 'string' ? r[4] : '',
            acao: 'erro',
            alteracoes: [],
            erros: [],
          };
          linhaDtos.push(linha);
          try {
            if (r.length !== 12) falha('Use as 12 colunas do modelo oficial.');
            for (const i of [0, 2, 3, 4, 5, 6, 7, 8, 11])
              if (r[i] !== null && typeof r[i] !== 'string')
                falha(
                  `A coluna ${i + 1} deve ser texto; códigos numéricos podem ter perdido zeros.`,
                );
            const sku = text(r[2], 'SKU', 64).toUpperCase();
            linha.sku = sku;
            const existing = bySku.get(sku),
              origin = String(r[0] ?? '');
            if (origin || (r[1] !== null && r[1] !== '')) {
              if (origin !== c.identity)
                falha('Origem não corresponde a este conjunto de dados. Não altere Origem/ID.');
              const raw = String(r[1] ?? '');
              if (!/^[1-9]\d*$/.test(raw)) falha('ID exportado inválido.');
              const id = identifier(Number(raw));
              if (byId.get(id)?.sku !== sku || existing?.id !== id)
                falha('Conflito entre ID e SKU. SKU não pode ser alterado.');
            }
            const catName = text(r[6], 'Categoria', 120),
              brandName = text(r[7], 'Marca', 120);
            normalizeReference({ nome: catName });
            normalizeReference({ nome: brandName });
            const category = refs.categorias.get(nameKey(catName)),
              brand = refs.marcas.get(nameKey(brandName));
            if (category && !category.ativo && existing?.categoriaId !== category.id)
              falha('Categoria inativa para nova associação.');
            if (brand && !brand.ativo && existing?.marcaId !== brand.id)
              falha('Marca inativa para nova associação.');
            if (r[11] !== 'ATIVO' && r[11] !== 'INATIVO')
              falha('Status deve ser ATIVO ou INATIVO.');
            const min = String(r[10] ?? '');
            if (!/^(0|[1-9]\d*)$/.test(min)) falha('Estoque mínimo deve ser inteiro não negativo.');
            const data = normalizeProduct({
              id: existing?.id,
              sku,
              codigoBarras: r[3],
              nome: r[4],
              descricao: r[5],
              categoriaId: category?.id ?? 1,
              marcaId: brand?.id ?? 1,
              unidadeComercial: r[8],
              precoVendaCentavos: moedaCentavos(r[9]),
              estoqueMinimo: integer(Number(min), 'Estoque mínimo', 0, 1_000_000_000),
              ativo: r[11] === 'ATIVO',
            }) as EntradaProduto;
            if (existing && data.unidadeComercial !== existing.unidadeComercial)
              falha('Unidade comercial é imutável. Use outro SKU para outra unidade.');
            const duplicate = skus.get(sku);
            if (duplicate) {
              duplicate.erros.push('SKU duplicado na planilha.');
              duplicate.acao = 'erro';
              falha('SKU duplicado na planilha.');
            }
            skus.set(sku, linha);
            if (data.codigoBarras) {
              const duplicateBar = bars.get(data.codigoBarras);
              if (duplicateBar) {
                duplicateBar.erros.push('Código de barras duplicado na planilha.');
                duplicateBar.acao = 'erro';
                falha('Código de barras duplicado na planilha.');
              }
              bars.set(data.codigoBarras, linha);
              const owner = barcodes.get(data.codigoBarras);
              if (owner && owner !== existing?.id)
                falha('Código de barras pertence a outro produto, inclusive inativo.');
            }
            if (!category && !aux.categorias.has(nameKey(catName)))
              aux.categorias.set(nameKey(catName), catName);
            if (!brand && !aux.marcas.has(nameKey(brandName)))
              aux.marcas.set(nameKey(brandName), brandName);
            const display = (
              p: EntradaProduto | Produto,
              field: (typeof compareFields)[number],
              isNew: boolean,
            ) => {
              if (field === 'precoVendaCentavos') return decimalCentavos(p.precoVendaCentavos);
              if (field === 'categoriaId')
                return isNew
                  ? (category?.nome ?? aux.categorias.get(nameKey(catName))!)
                  : refs.categoriasId.get(p.categoriaId)!.nome;
              if (field === 'marcaId')
                return isNew
                  ? (brand?.nome ?? aux.marcas.get(nameKey(brandName))!)
                  : refs.marcasId.get(p.marcaId)!.nome;
              if (field === 'ativo') return p.ativo ? 'ATIVO' : 'INATIVO';
              return String(p[field] ?? '');
            };
            const changes = existing
              ? compareFields.filter((f) =>
                  f === 'categoriaId'
                    ? !category || existing.categoriaId !== category.id
                    : f === 'marcaId'
                      ? !brand || existing.marcaId !== brand.id
                      : existing[f] !== data[f],
                )
              : [];
            linha.acao = existing ? (changes.length ? 'atualizar' : 'inalterado') : 'novo';
            linha.alteracoes = (existing ? changes : compareFields).map((f) => ({
              campo: labels[f] ?? f,
              anterior: existing ? display(existing, f, false) : '',
              novo: display(data, f, true),
            }));
            comandos.push({
              linha: linha.linha,
              dados: data,
              categoria: category?.nome ?? aux.categorias.get(nameKey(catName))!,
              marca: brand?.nome ?? aux.marcas.get(nameKey(brandName))!,
              acao: linha.acao,
            });
          } catch (e) {
            linha.erros.push(
              e instanceof PlanilhaError ||
                (e instanceof Error && 'code' in e && e.code === 'VALIDATION')
                ? e.message
                : 'Dados inválidos nesta linha. Confira o modelo oficial.',
            );
          }
        }
        return {
          revisao: c.revisao,
          hash: digest(rows),
          linhas: linhaDtos,
          comandos,
          auxiliares: {
            categorias: [...aux.categorias.values()],
            marcas: [...aux.marcas.values()],
          },
        };
      })
      .deferred();
  }
  function apply(
    rows: MatrizCatalogo,
    revision: string,
    operation: string,
    allowAux: boolean,
  ): ResultadoLoteCatalogo {
    return db
      .transaction(() => {
        const hash = digest({ rows, allowAux }),
          old = db
            .prepare('SELECT tipo,hash_entrada,resultado_json FROM operacoes WHERE id=?')
            .get(operation) as
            | { tipo: string; hash_entrada: string; resultado_json: string }
            | undefined;
        if (old) {
          if (old.tipo !== 'PLANILHA_CATALOGO' || old.hash_entrada !== hash)
            throw new PlanilhaError(
              'CONFLITO',
              'Identidade de importação já usada com outro conteúdo.',
            );
          return JSON.parse(old.resultado_json) as ResultadoLoteCatalogo;
        }
        const p = preview(rows);
        if (p.revisao !== revision)
          throw new PlanilhaError(
            'PREVIA_DESATUALIZADA',
            'O catálogo mudou. Selecione novamente a planilha e confira a nova prévia.',
          );
        if (p.linhas.some((l) => l.erros.length))
          throw new PlanilhaError(
            'LOTE_INVALIDO',
            'Corrija todas as linhas com erros antes de confirmar.',
          );
        if ((p.auxiliares.categorias.length || p.auxiliares.marcas.length) && !allowAux)
          throw new PlanilhaError(
            'CONFIRMACAO_AUXILIARES',
            'Confirme explicitamente a criação das categorias e marcas apresentadas.',
          );
        const result: ResultadoLoteCatalogo = {
          novos: p.linhas.filter((l) => l.acao === 'novo').length,
          atualizados: p.linhas.filter((l) => l.acao === 'atualizar').length,
          inalterados: p.linhas.filter((l) => l.acao === 'inalterado').length,
          categorias: p.auxiliares.categorias.length,
          marcas: p.auxiliares.marcas.length,
        };
        if (!result.novos && !result.atualizados) return result;
        const motivo = 'Importação de catálogo MNR-CATALOGO-V1';
        db.prepare('INSERT INTO operacoes VALUES(?,?,?,?,?)').run(
          operation,
          'PLANILHA_CATALOGO',
          hash,
          'null',
          new Date().toISOString(),
        );
        const maps = { categorias: new Map<string, number>(), marcas: new Map<string, number>() };
        const current = catalog();
        for (const key of ['categorias', 'marcas'] as const)
          for (const r of current[key]) maps[key].set(nameKey(r.nome), r.id);
        for (const key of ['categorias', 'marcas'] as const)
          for (const [i, nome] of p.auxiliares[key].entries()) {
            const ref = cat.saveReference(key === 'categorias' ? 'CATEGORIA' : 'MARCA', {
              operacaoId: `${operation}-${key}-${i}`,
              motivo,
              dados: { nome, ativo: true },
            });
            maps[key].set(nameKey(nome), ref.id);
          }
        for (const row of p.comandos) {
          if (row.acao === 'inalterado') continue;
          cat.saveProduct({
            operacaoId: `${operation}-produto-${row.linha}`,
            motivo,
            dados: {
              ...row.dados,
              categoriaId: maps.categorias.get(nameKey(row.categoria))!,
              marcaId: maps.marcas.get(nameKey(row.marca))!,
            },
          });
        }
        db.prepare('UPDATE operacoes SET resultado_json=? WHERE id=?').run(
          JSON.stringify(result),
          operation,
        );
        return result;
      })
      .immediate();
  }
  function exportRows() {
    return db
      .transaction(() => {
        const c = catalog(),
          refs = references(c);
        const options = (values: Referencia[]) =>
          [
            ...new Map(
              values.filter((r) => r.ativo).map((r) => [nameKey(r.nome), r.nome]),
            ).values(),
          ].sort((a, b) => a.localeCompare(b, 'pt-BR', { sensitivity: 'base' }));
        return {
          rows: c.products.map((p) => [
            c.identity,
            String(p.id),
            p.sku,
            p.codigoBarras ?? '',
            p.nome,
            p.descricao ?? '',
            refs.categoriasId.get(p.categoriaId)!.nome,
            refs.marcasId.get(p.marcaId)!.nome,
            p.unidadeComercial!,
            decimalCentavos(p.precoVendaCentavos),
            p.estoqueMinimo,
            p.ativo ? 'ATIVO' : 'INATIVO',
          ]) as MatrizCatalogo,
          aux: { categorias: options(c.categorias), marcas: options(c.marcas) },
        };
      })
      .deferred();
  }
  return { preview, apply, exportRows };
}
